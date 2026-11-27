import { NextRequest, NextResponse } from 'next/server';
import { evaluateCancellationPolicy } from '@/lib/booking-engine';
import { extractBearerToken, verifyGuestSessionToken } from '@/lib/guest-auth';
import { readDb } from '@/lib/store';

export async function GET(req: NextRequest) {
  const token = extractBearerToken(req.headers.get('authorization'));
  const payload = verifyGuestSessionToken(token);
  if (!payload) {
    return NextResponse.json(
      { error: 'Please sign in to view your bookings.' },
      { status: 401 }
    );
  }

  const db = await readDb();
  const user = db.guestUsers.find((u) => u.id === payload.uid);
  if (!user) {
    return NextResponse.json({ error: 'Account not found.' }, { status: 401 });
  }

  const nowIso = new Date().toISOString();
  const emailLower = user.email.toLowerCase();

  const myBookings = db.bookings
    .filter(
      (b) =>
        b.userId === user.id || b.guestEmail.toLowerCase() === emailLower
    )
    .map((b) => ({
      booking: b,
      estate: db.estates.find((e) => e.id === b.estateId) || null,
      cancellationPreview: evaluateCancellationPolicy({
        checkIn: b.checkIn,
        totalAmount: b.totalAmount,
        status: b.status,
        nowIso,
      }),
    }));

  return NextResponse.json({
    bookings: myBookings,
    settings: db.settings,
  });
}
