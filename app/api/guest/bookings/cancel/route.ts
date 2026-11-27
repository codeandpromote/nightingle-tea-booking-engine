import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  evaluateCancellationPolicy,
  formatInr,
} from '@/lib/booking-engine';
import { extractBearerToken, verifyGuestSessionToken } from '@/lib/guest-auth';
import { mutateDb } from '@/lib/store';

export async function POST(req: NextRequest) {
  const token = extractBearerToken(req.headers.get('authorization'));
  const payload = verifyGuestSessionToken(token);
  if (!payload) {
    return NextResponse.json(
      { error: 'Sign in required to cancel a reservation online.' },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const bookingRef = String(body.bookingRef || '').trim().toUpperCase();
    const reason = String(body.reason || '').trim().slice(0, 300);

    if (!bookingRef) {
      return NextResponse.json(
        { error: 'Booking Reference ID is required.' },
        { status: 422 }
      );
    }

    const out = await mutateDb((draft) => {
      const user = draft.guestUsers.find((u) => u.id === payload.uid);
      if (!user) {
        throw new Error('Guest account not found.');
      }

      const booking = draft.bookings.find(
        (b) => b.bookingRef.toUpperCase() === bookingRef
      );
      if (!booking) {
        throw new Error('Reservation not found.');
      }

      const isOwner =
        booking.userId === user.id ||
        booking.guestEmail.toLowerCase() === user.email.toLowerCase();
      if (!isOwner) {
        throw new Error('You do not have permission to cancel this reservation.');
      }

      const nowIso = new Date().toISOString();
      const evaluation = evaluateCancellationPolicy({
        checkIn: booking.checkIn,
        totalAmount: booking.totalAmount,
        status: booking.status,
        nowIso,
      });

      if (!evaluation.eligible) {
        throw new Error(
          evaluation.reasonIfIneligible || 'This booking is not eligible for online cancellation.'
        );
      }

      booking.status = 'CANCELLED';
      booking.holdExpiresAt = null;
      booking.cancelledAt = nowIso;
      booking.cancelledBy = `GUEST:${user.email}`;
      booking.cancellationReason = reason || 'Cancelled by guest via Account Portal';
      booking.refundPercentage = evaluation.refundPercentage;
      booking.refundAmount = evaluation.refundAmount;
      booking.updatedAt = nowIso;

      const notifId = `notif-${crypto.randomBytes(5).toString('hex')}`;
      draft.adminNotifications.unshift({
        id: notifId,
        type: 'GUEST_CANCELLATION',
        bookingRef: booking.bookingRef,
        title: `Guest Cancelled Booking ${booking.bookingRef}`,
        message: `${booking.guestName} cancelled ${booking.estateName} (${booking.checkIn} → ${booking.checkOut}). Policy: ${evaluation.tierLabel}. Refund due: ${formatInr(evaluation.refundAmount)}.${reason ? ` Reason: "${reason}"` : ''}`,
        guestName: booking.guestName,
        guestEmail: booking.guestEmail,
        estateName: booking.estateName,
        refundPercentage: evaluation.refundPercentage,
        refundAmount: evaluation.refundAmount,
        cancellationReason: booking.cancellationReason,
        isRead: false,
        createdAt: nowIso,
      });

      draft.auditLogs.unshift({
        id: `aud-${Date.now()}`,
        actor: `GUEST:${user.email}`,
        action: 'GUEST_CANCELLED_BOOKING',
        targetRef: booking.bookingRef,
        details: `Cancelled ${booking.estateName} (${booking.checkIn}..${booking.checkOut}); policy ${evaluation.refundPercentage}% refund (${formatInr(evaluation.refundAmount)}); inventory released. Reason: ${booking.cancellationReason}`,
        createdAt: nowIso,
      });

      return { booking, evaluation };
    });

    return NextResponse.json(out);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to cancel reservation.';
    const status = msg.includes('permission') ? 403 : 422;
    return NextResponse.json({ error: msg }, { status });
  }
}
