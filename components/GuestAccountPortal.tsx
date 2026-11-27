'use client';

import React from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CANCELLATION_POLICY_TIERS,
  formatInr,
  type Booking,
  type CancellationEvaluation,
  type Estate,
  type GuestUserPublic,
  type SystemSettings,
} from '@/lib/booking-engine';
import { DigitalReceiptCard, StatusText } from './DigitalReceiptCard';

interface GuestBookingItem {
  booking: Booking;
  estate: Estate | null;
  cancellationPreview: CancellationEvaluation;
}

interface GuestAccountPortalProps {
  guestUser: GuestUserPublic | null;
  guestToken: string | null;
  onAuthSuccess: (user: GuestUserPublic, token: string) => void;
  onLogout: () => void;
  onBookingChanged?: () => void;
  onStartNewBooking: () => void;
}

export default function GuestAccountPortal({
  guestUser,
  guestToken,
  onAuthSuccess,
  onLogout,
  onBookingChanged,
  onStartNewBooking,
}: GuestAccountPortalProps) {
  const [authMode, setAuthMode] = React.useState<'LOGIN' | 'SIGNUP'>('LOGIN');
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [city, setCity] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [authLoading, setAuthLoading] = React.useState(false);
  const [authError, setAuthError] = React.useState<string | null>(null);

  const [bookings, setBookings] = React.useState<GuestBookingItem[]>([]);
  const [settings, setSettings] = React.useState<SystemSettings | null>(null);
  const [loadingBookings, setLoadingBookings] = React.useState(false);
  const [actionBanner, setActionBanner] = React.useState<string | null>(null);
  const [selectedReceipt, setSelectedReceipt] = React.useState<GuestBookingItem | null>(null);

  // Cancellation modal state
  const [cancelTarget, setCancelTarget] = React.useState<GuestBookingItem | null>(null);
  const [cancelReason, setCancelReason] = React.useState('');
  const [cancelling, setCancelling] = React.useState(false);
  const [cancelError, setCancelError] = React.useState<string | null>(null);

  const loadMyBookings = React.useCallback(async () => {
    if (!guestToken) return;
    setLoadingBookings(true);
    try {
      const res = await fetch('/api/guest/bookings', {
        headers: { Authorization: `Bearer ${guestToken}` },
      });
      if (!res.ok) return;
      const json = await res.json();
      setBookings(json.bookings || []);
      setSettings(json.settings || null);
    } finally {
      setLoadingBookings(false);
    }
  }, [guestToken]);

  React.useEffect(() => {
    if (!guestToken) return;
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/guest/bookings', {
          headers: { Authorization: `Bearer ${guestToken}` },
        });
        if (!res.ok || !active) return;
        const json = await res.json();
        if (!active) return;
        setBookings(json.bookings || []);
        setSettings(json.settings || null);
      } catch {
        // Ignore transient unmount/network errors
      }
    })();
    return () => {
      active = false;
    };
  }, [guestToken]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/guest/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: authMode,
          name,
          phone,
          city,
          email,
          password,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Authentication failed.');
        return;
      }
      setPassword('');
      onAuthSuccess(json.user, json.token);
    } catch {
      setAuthError('Network error while contacting authentication service.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelTarget || !guestToken) return;
    setCancelling(true);
    setCancelError(null);
    try {
      const res = await fetch('/api/guest/bookings/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${guestToken}`,
        },
        body: JSON.stringify({
          bookingRef: cancelTarget.booking.bookingRef,
          reason: cancelReason,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setCancelError(json.error || 'Could not cancel booking.');
        return;
      }
      const ev = json.evaluation as CancellationEvaluation;
      setActionBanner(
        `Booking ${cancelTarget.booking.bookingRef} cancelled. ${ev.tierLabel} · Refund eligible: ${formatInr(ev.refundAmount)}. Admin team has been notified and room inventory released.`
      );
      setCancelTarget(null);
      setCancelReason('');
      await loadMyBookings();
      onBookingChanged?.();
    } catch {
      setCancelError('Network error cancelling reservation.');
    } finally {
      setCancelling(false);
    }
  };

  if (!guestUser || !guestToken) {
    return (
      <section className="mx-auto max-w-[1000px] px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 cols: Auth Card */}
          <div className="lg:col-span-7 rounded-xl border border-[#E4E4E0] bg-white p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-wide text-[#556159]">
              Nightingale Tea Tourism · Guest Portal
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-bold text-[#141C17]">
              {authMode === 'LOGIN' ? 'Sign In to Your Guest Account' : 'Create a Guest Account'}
            </h1>
            <p className="mt-2 text-sm text-[#556159]">
              Manage your estate stays, download receipts, and cancel eligible bookings online under our transparent refund policy.
            </p>

            {/* Login / Sign Up Switcher */}
            <div className="mt-5 grid grid-cols-2 gap-1 rounded-lg bg-[#F2F4F0] p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('LOGIN');
                  setAuthError(null);
                }}
                className={`rounded-md py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  authMode === 'LOGIN'
                    ? 'bg-white text-[#141C17] shadow-xs'
                    : 'text-[#556159] hover:text-[#141C17]'
                }`}
              >
                Guest Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('SIGNUP');
                  setAuthError(null);
                }}
                className={`rounded-md py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  authMode === 'SIGNUP'
                    ? 'bg-white text-[#141C17] shadow-xs'
                    : 'text-[#556159] hover:text-[#141C17]'
                }`}
              >
                Create Account (Sign Up)
              </button>
            </div>

            {authError && (
              <div className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B]">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
              {authMode === 'SIGNUP' && (
                <>
                  <div>
                    <label htmlFor="auth-name" className="block text-xs font-semibold text-[#556159] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rituparna Sen"
                      className="w-full rounded-lg border border-[#E4E4E0] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="auth-phone" className="block text-xs font-semibold text-[#556159] mb-1.5">
                        Phone / WhatsApp
                      </label>
                      <input
                        id="auth-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9830123456"
                        className="w-full rounded-lg border border-[#E4E4E0] px-3 py-2.5 text-sm font-[family-name:var(--font-mono)]"
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-city" className="block text-xs font-semibold text-[#556159] mb-1.5">
                        City
                      </label>
                      <input
                        id="auth-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Kolkata"
                        className="w-full rounded-lg border border-[#E4E4E0] px-3 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-[#556159] mb-1.5">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="anirban.c@example.com"
                  className="w-full rounded-lg border border-[#E4E4E0] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-semibold text-[#556159] mb-1.5">
                  Password {authMode === 'SIGNUP' ? '(min. 6 characters)' : ''}
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#E4E4E0] px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-lg bg-[#1B4332] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#143326] disabled:opacity-60 cursor-pointer"
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'LOGIN'
                    ? 'Sign In & View My Bookings'
                    : 'Create Account & Continue'}
              </button>
            </form>

            {authMode === 'LOGIN' && (
              <div className="mt-4 border-t border-[#E4E4E0] pt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('anirban.c@example.com');
                    setPassword('Guest@2026');
                  }}
                  className="w-full rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] px-3 py-2 text-xs font-semibold text-[#1B4332] hover:bg-[#F2F4F0] cursor-pointer"
                >
                  Fill Demo Guest Credentials (anirban.c@example.com)
                </button>
                <div className="text-center">
                  <button
                    type="button"
                    onClick={onStartNewBooking}
                    className="text-xs text-[#556159] underline hover:text-[#1B4332] cursor-pointer"
                  >
                    Prefer not to sign up? Continue with Fast Guest Checkout →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right 5 cols: Cancellation Policy & Account Benefits */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#1B4332]">
                <ShieldCheck className="h-5 w-5" />
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#141C17]">
                  Official Cancellation Policy
                </h2>
              </div>
              <p className="text-xs text-[#556159] leading-relaxed">
                Signed-in guests can cancel reservations directly from My Bookings. Refund eligibility is calculated automatically from check-in time and our estate administration is notified instantly.
              </p>
              <div className="space-y-3 pt-1">
                {CANCELLATION_POLICY_TIERS.map((tier) => (
                  <div
                    key={tier.window}
                    className="rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] p-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#141C17]">{tier.window}</span>
                      <span
                        className={`font-[family-name:var(--font-mono)] font-bold ${
                          tier.refundPercentage === 100
                            ? 'text-[#166534]'
                            : tier.refundPercentage === 50
                              ? 'text-[#B45309]'
                              : 'text-[#B91C1C]'
                        }`}
                      >
                        {tier.refundLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#556159]">{tier.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[1120px] px-4 sm:px-6 py-10 space-y-6">
      {/* Guest Header */}
      <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-[#F2F4F0] p-2.5 text-[#1B4332]">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#556159]">Signed-In Guest Account</p>
            <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold text-[#141C17]">
              {guestUser.name}
            </h1>
            <p className="text-xs text-[#556159] font-[family-name:var(--font-mono)]">
              {guestUser.email} · {guestUser.phone}
              {guestUser.city ? ` · ${guestUser.city}` : ''}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadMyBookings}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E0] px-3 py-2 text-xs font-semibold text-[#141C17] hover:bg-[#F2F4F0] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={onStartNewBooking}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143326] cursor-pointer"
          >
            <Calendar className="h-3.5 w-3.5" />
            Book New Stay
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] px-3 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {actionBanner && (
        <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3.5 text-sm text-[#166534] flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{actionBanner}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss banner"
            onClick={() => setActionBanner(null)}
            className="cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Official Cancellation Policy Strip */}
      <div className="rounded-xl border border-[#E4E4E0] bg-white p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-bold text-[#141C17]">
            Nightingale Tea Tourism · Cancellation &amp; Refund Policy
          </h2>
          <span className="text-xs text-[#556159]">
            Online cancellations release inventory and alert Kolkata HO immediately
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {CANCELLATION_POLICY_TIERS.map((tier) => (
            <div
              key={tier.window}
              className="rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] p-3 text-xs"
            >
              <div className="font-semibold text-[#141C17]">{tier.window}</div>
              <div
                className={`mt-0.5 font-[family-name:var(--font-mono)] font-bold ${
                  tier.refundPercentage === 100
                    ? 'text-[#166534]'
                    : tier.refundPercentage === 50
                      ? 'text-[#B45309]'
                      : 'text-[#B91C1C]'
                }`}
              >
                {tier.refundLabel}
              </div>
              <p className="mt-1 text-[11px] text-[#556159]">{tier.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* My Bookings List */}
      <div className="space-y-4">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#141C17]">
          My Reservations ({bookings.length})
        </h2>

        {loadingBookings ? (
          <div className="rounded-xl border border-[#E4E4E0] bg-white p-6 text-sm text-[#556159]">
            Loading your estate reservations...
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-xl border border-[#E4E4E0] bg-white p-8 text-center space-y-3">
            <p className="text-sm text-[#556159]">
              No reservations linked to <span className="font-semibold text-[#141C17]">{guestUser.email}</span> yet.
            </p>
            <button
              type="button"
              onClick={onStartNewBooking}
              className="rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143326] cursor-pointer"
            >
              Explore Estates &amp; Book Your First Stay
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((item) => {
              const { booking, cancellationPreview } = item;
              return (
                <article
                  key={booking.id}
                  className="rounded-xl border border-[#E4E4E0] bg-white p-5 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <span className="font-[family-name:var(--font-mono)] font-bold text-[#1B4332]">
                          {booking.bookingRef}
                        </span>
                        <span aria-hidden="true">·</span>
                        <StatusText status={booking.status} />
                      </div>
                      <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#141C17]">
                        {booking.estateName}
                      </h3>
                      <p className="text-xs text-[#556159]">
                        {booking.roomSummary} ·{' '}
                        <span className="font-[family-name:var(--font-mono)] text-[#141C17]">
                          {booking.checkIn} → {booking.checkOut} ({booking.nights}N)
                        </span>
                      </p>
                      {booking.addOns && booking.addOns.length > 0 && (
                        <p className="text-xs text-[#556159]">
                          Add-ons:{' '}
                          {booking.addOns.map((a) => `${a.name} (${formatInr(a.lineTotal)})`).join(', ')}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col md:items-end gap-2 shrink-0">
                      <div className="font-[family-name:var(--font-mono)] text-xl font-bold text-[#1B4332] tabular-nums">
                        {formatInr(booking.totalAmount)}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedReceipt(item)}
                          className="rounded-lg border border-[#E4E4E0] px-3 py-1.5 text-xs font-semibold text-[#141C17] hover:bg-[#F2F4F0] cursor-pointer"
                        >
                          View Receipt
                        </button>
                        {cancellationPreview.eligible && (
                          <button
                            type="button"
                            onClick={() => {
                              setCancelTarget(item);
                              setCancelReason('');
                              setCancelError(null);
                            }}
                            className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
                          >
                            Cancel Booking
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Live Cancellation Eligibility or Cancelled Summary */}
                  {booking.status === 'CANCELLED' ? (
                    <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <strong>Cancelled</strong>
                        {booking.cancellationReason ? ` · Reason: ${booking.cancellationReason}` : ''}
                      </div>
                      <div className="font-[family-name:var(--font-mono)] font-bold tabular-nums">
                        Refund Eligible: {booking.refundPercentage ?? 0}% (
                        {formatInr(booking.refundAmount ?? 0)})
                      </div>
                    </div>
                  ) : cancellationPreview.eligible ? (
                    <div className="rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] px-4 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-[#556159]">
                        <strong className="text-[#141C17]">Cancellation Window:</strong>{' '}
                        {cancellationPreview.tierLabel}
                      </span>
                      <span className="font-[family-name:var(--font-mono)] font-semibold text-[#1B4332] tabular-nums">
                        Est. Refund: {formatInr(cancellationPreview.refundAmount)}
                      </span>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Receipt Preview Drawer / Modal */}
      {selectedReceipt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Digital Reservation Receipt"
          className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4 flex items-center justify-center"
        >
          <div className="w-full max-w-3xl relative my-8">
            <button
              type="button"
              aria-label="Close receipt modal"
              onClick={() => setSelectedReceipt(null)}
              className="no-print absolute right-4 top-4 z-10 rounded-lg border border-[#E4E4E0] bg-white p-1.5 text-[#141C17] hover:bg-[#F2F4F0] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <DigitalReceiptCard
              booking={selectedReceipt.booking}
              estate={selectedReceipt.estate}
              settings={settings}
            />
          </div>
        </div>
      )}

      {/* Cancel Booking Confirmation Modal */}
      {cancelTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm Booking Cancellation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={handleConfirmCancel}
            className="w-full max-w-lg rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-[#B91C1C]">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#141C17]">
                  Cancel Booking {cancelTarget.booking.bookingRef}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close cancellation dialog"
                onClick={() => setCancelTarget(null)}
                className="cursor-pointer p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] p-4 space-y-2 text-xs tabular-nums">
              <div className="flex justify-between">
                <span className="text-[#556159]">Estate &amp; Stay</span>
                <span className="font-semibold text-[#141C17]">
                  {cancelTarget.booking.estateName} ({cancelTarget.booking.checkIn} →{' '}
                  {cancelTarget.booking.checkOut})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#556159]">Booking Total</span>
                <span className="font-[family-name:var(--font-mono)] font-semibold">
                  {formatInr(cancelTarget.booking.totalAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#556159]">Applicable Policy Tier</span>
                <span className="font-semibold text-[#141C17]">
                  {cancelTarget.cancellationPreview.tierLabel}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E4E4E0] pt-2 text-sm font-bold text-[#1B4332]">
                <span>Refundable Amount</span>
                <span className="font-[family-name:var(--font-mono)]">
                  {formatInr(cancelTarget.cancellationPreview.refundAmount)} (
                  {cancelTarget.cancellationPreview.refundPercentage}%)
                </span>
              </div>
              <p className="text-[11px] text-[#556159]">
                {cancelTarget.cancellationPreview.policySummary}
              </p>
            </div>

            <div>
              <label
                htmlFor="cancel-reason-input"
                className="block text-xs font-semibold text-[#556159] mb-1.5"
              >
                Reason for Cancellation (Shared with Admin Team)
              </label>
              <textarea
                id="cancel-reason-input"
                rows={3}
                required
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Change in travel schedule / flight rescheduled..."
                className="w-full rounded-lg border border-[#E4E4E0] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B4332]"
              />
            </div>

            {cancelError && (
              <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]">
                {cancelError}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-lg border border-[#E4E4E0] px-4 py-2 text-xs font-semibold text-[#141C17] hover:bg-[#F2F4F0] cursor-pointer"
              >
                Keep Reservation
              </button>
              <button
                type="submit"
                disabled={cancelling}
                className="rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#991B1B] disabled:opacity-60 cursor-pointer"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation & Notify Admin'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
