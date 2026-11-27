'use client';

import React from 'react';
import type {
  DailyAvailability,
  Estate,
  GuestUserPublic,
  StaySearchSummary,
  SystemSettings,
} from '@/lib/booking-engine';
import TopNavbar, { type AppSection } from './TopNavbar';
import GuestBookingPortal from './GuestBookingPortal';
import GuestAccountPortal from './GuestAccountPortal';
import { TrackBookingSection } from './DigitalReceiptCard';
import AdminConsole from './AdminConsole';
import PhpCpanelKit from './PhpCpanelKit';

interface NightingalePortalShellProps {
  initialEstates: Estate[];
  initialCalendars: Record<string, DailyAvailability[]>;
  initialSearchSummaries: Record<string, StaySearchSummary>;
  initialSettings: SystemSettings;
  initialPendingCount: number;
}

export default function NightingalePortalShell({
  initialEstates,
  initialCalendars,
  initialSearchSummaries,
  initialSettings,
  initialPendingCount,
}: NightingalePortalShellProps) {
  const [activeSection, setActiveSection] = React.useState<AppSection>('booking');
  const [pendingCount, setPendingCount] = React.useState<number>(initialPendingCount);
  const [guestUser, setGuestUser] = React.useState<GuestUserPublic | null>(null);
  const [guestToken, setGuestToken] = React.useState<string | null>(null);
  const bookingSectionRef = React.useRef<HTMLElement | null>(null);

  const syncPendingCount = React.useCallback(async () => {
    try {
      const res = await fetch('/api/admin/dashboard');
      if (!res.ok) return;
      const json = await res.json();
      if (json?.kpis?.pendingVerifications !== undefined) {
        setPendingCount(json.kpis.pendingVerifications);
      }
    } catch {
      // ignore transient errors
    }
  }, []);

  const handleBookNow = () => {
    setActiveSection('booking');
    setTimeout(() => {
      bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleGuestAuthSuccess = (user: GuestUserPublic, token: string) => {
    setGuestUser(user);
    setGuestToken(token);
  };

  const handleGuestLogout = () => {
    setGuestUser(null);
    setGuestToken(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8]">
      <TopNavbar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onBookNow={handleBookNow}
        pendingCount={pendingCount}
        guestName={guestUser?.name || null}
      />

      <main className="flex-1">
        {activeSection === 'booking' && (
          <GuestBookingPortal
            initialEstates={initialEstates}
            initialCalendars={initialCalendars}
            initialSearchSummaries={initialSearchSummaries}
            initialSettings={initialSettings}
            guestUser={guestUser}
            guestToken={guestToken}
            onGuestAuthSuccess={handleGuestAuthSuccess}
            onOpenAccount={() => setActiveSection('account')}
            onBookingCreated={syncPendingCount}
            bookingSectionRef={bookingSectionRef}
          />
        )}

        {activeSection === 'account' && (
          <GuestAccountPortal
            guestUser={guestUser}
            guestToken={guestToken}
            onAuthSuccess={handleGuestAuthSuccess}
            onLogout={handleGuestLogout}
            onBookingChanged={syncPendingCount}
            onStartNewBooking={handleBookNow}
          />
        )}

        {activeSection === 'track' && <TrackBookingSection />}

        {activeSection === 'admin' && (
          <AdminConsole onDataChanged={syncPendingCount} />
        )}

        {activeSection === 'php-kit' && <PhpCpanelKit />}
      </main>

      <footer className="no-print border-t border-[#E4E4E0] bg-white py-8">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs text-[#556159]">
          <div className="leading-relaxed">
            <span className="font-semibold text-[#141C17]">Nightingale Tea Tourism</span>
            {' · '}A unit of Civil Engineers Enterprises Pvt. Ltd.{' · '}Kolkata &amp; Dooars Heritage Stays
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 shrink-0">
            <span className="whitespace-nowrap">{initialSettings.supportPhone}</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">{initialSettings.supportEmail}</span>
            <span aria-hidden="true">·</span>
            <a
              href="https://nightingaletea.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[#1B4332] whitespace-nowrap"
            >
              nightingaletea.com
            </a>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setActiveSection('php-kit')}
              className="underline hover:text-[#1B4332] cursor-pointer whitespace-nowrap"
            >
              cPanel PHP Deployment Kit
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
