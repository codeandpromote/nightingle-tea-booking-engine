'use client';

import React from 'react';
import {
  Building2,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  ADDON_CATALOG,
  CANCELLATION_POLICY_TIERS,
  COMPLIMENTARY_EXPERIENCES_CATALOG,
  ESTATE_RULES,
  NIGHTINGALE_EXPERIENCE_INCLUSIONS,
  type SystemSettings,
} from '@/lib/booking-engine';

interface BrochureExperiencesSectionProps {
  settings: SystemSettings;
  onScrollToReserve: () => void;
}

export default function BrochureExperiencesSection({
  settings,
  onScrollToReserve,
}: BrochureExperiencesSectionProps) {
  const foodCatalog = ADDON_CATALOG.filter((i) => i.category === 'FOOD');
  const activityCatalog = ADDON_CATALOG.filter((i) => i.category === 'ACTIVITY');
  const bank = settings.bankDetails || {
    accountName: 'Civil Engineers Enterprises Pvt. Ltd.',
    accountNumber: '40949914973',
    bankName: 'State Bank of India',
    branchName: 'Specialised Institutional Branch, Kolkata',
    ifscCode: 'SBIN0000001',
  };

  return (
    <section
      id="brochure-schedule"
      className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-10"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E4E0] pb-5">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#556159]">
            Introductory Offer · Official Tariff &amp; Activity Schedule
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold text-[#141C17]">
            Stay Tariffs, Tea Experiences &amp; Group Activities
          </h2>
        </div>
        <button
          type="button"
          onClick={onScrollToReserve}
          className="self-start sm:self-auto rounded-lg bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143326] cursor-pointer whitespace-nowrap"
        >
          Customize &amp; Book Above
        </button>
      </div>

      {/* 1. Complete Stay & Tariffs + Additional Food & Tea Experiences */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-[#E4E4E0] bg-white overflow-hidden">
          <div className="bg-[#1B4332] px-5 py-3 text-white flex items-center justify-between">
            <h3 className="text-sm font-bold">Accommodation Tariffs (Per Night · Double Occupancy)</h3>
            <span className="text-[11px] opacity-85">Introductory Offer</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs tabular-nums">
              <thead className="bg-[#F2F4F0] text-[#556159]">
                <tr>
                  <th className="px-4 py-2.5 text-left font-semibold">Particulars</th>
                  <th className="px-4 py-2.5 text-right font-semibold">MAP (Breakfast &amp; Dinner)</th>
                  <th className="px-4 py-2.5 text-right font-semibold">All Meals Plan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E0]">
                <tr className="bg-[#FAFAF8]">
                  <td colSpan={3} className="px-4 py-2 font-bold text-[#1B4332]">
                    Mateli Tea Estate &amp; Jainti Tea Estate
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-[#141C17]">Tea Garden Room – Double Occupancy / Night</td>
                  <td className="px-4 py-2.5 text-right font-[family-name:var(--font-mono)] font-semibold">Rs. 10,000.00</td>
                  <td className="px-4 py-2.5 text-right font-[family-name:var(--font-mono)] font-semibold">Rs. 12,000.00</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-[#556159]">Extra Adult</td>
                  <td className="px-4 py-2.5 text-right font-[family-name:var(--font-mono)]">Rs. 3,500.00</td>
                  <td className="px-4 py-2.5 text-right font-[family-name:var(--font-mono)]">Rs. 5,000.00</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-[#556159]">Child (5–12 Years)</td>
                  <td className="px-4 py-2.5 text-right font-[family-name:var(--font-mono)]">Rs. 3,500.00</td>
                  <td className="px-4 py-2.5 text-right font-[family-name:var(--font-mono)]">Rs. 2,000.00</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-[#556159]">Child Below 5 Years (sharing parents&apos; room, max 1)</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-[#166534]">Complimentary</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-[#166534]">Complimentary</td>
                </tr>

                <tr className="bg-[#FAFAF8]">
                  <td colSpan={3} className="px-4 py-2 font-bold text-[#1B4332]">
                    Chuapara Tea Estate
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-[#141C17]">Tea Garden Room – Double Occupancy / Night</td>
                  <td className="px-4 py-2.5 text-right font-[family-name:var(--font-mono)] font-semibold">Rs. 8,000.00</td>
                  <td className="px-4 py-2.5 text-right font-[family-name:var(--font-mono)] font-semibold">Rs. 10,000.00</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-[#556159]">Extra Adult</td>
                  <td className="px-4 py-2.5 text-right font-[family-name:var(--font-mono)]">Rs. 2,500.00</td>
                  <td className="px-4 py-2.5 text-right font-[family-name:var(--font-mono)]">Rs. 3,000.00</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-[#556159]">Child (5–12 Years)</td>
                  <td className="px-4 py-2.5 text-right font-[family-name:var(--font-mono)]">Rs. 2,000.00</td>
                  <td className="px-4 py-2.5 text-right font-[family-name:var(--font-mono)]">Rs. 1,500.00</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 text-[#556159]">Child Below 5 Years (sharing parents&apos; room, max 1)</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-[#166534]">Complimentary</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-[#166534]">Complimentary</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="border-t border-[#E4E4E0] bg-[#FAFAF8] px-4 py-2.5 text-[11px] text-[#556159]">
            <strong>Meal Plan Terms:</strong> MAP includes Breakfast &amp; Dinner. All Meals includes 3 major meals (Breakfast, Lunch &amp; Dinner) with evening snacks and tea/coffee.
          </div>
        </div>

        {/* Right 5 cols: Tea Tourism Experiences & Additional Food */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-[#E4E4E0] bg-white overflow-hidden">
            <div className="bg-[#1B4332] px-5 py-3 text-white flex items-center justify-between">
              <h3 className="text-sm font-bold">Tea Tourism Experiences</h3>
              <span className="text-[11px] opacity-85">Introductory Complimentary</span>
            </div>
            <div className="divide-y divide-[#E4E4E0] text-xs">
              {COMPLIMENTARY_EXPERIENCES_CATALOG.map((exp) => (
                <div key={exp.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <span className="font-medium text-[#141C17]">{exp.name}</span>
                  <div className="shrink-0 text-right">
                    <span className="line-through text-[#8A948D] mr-1.5 font-[family-name:var(--font-mono)] text-[11px]">
                      {exp.originalRateLabel}
                    </span>
                    <span className="font-semibold text-[#166534]">Complimentary</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E4E4E0] bg-white overflow-hidden">
            <div className="bg-[#1B4332] px-5 py-3 text-white">
              <h3 className="text-sm font-bold">Additional Food</h3>
            </div>
            <div className="divide-y divide-[#E4E4E0] text-xs tabular-nums">
              {foodCatalog.map((f) => (
                <div key={f.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <span className="font-medium text-[#141C17]">{f.name}</span>
                  <span className="font-[family-name:var(--font-mono)] font-semibold text-[#1B4332] shrink-0">
                    {f.rateLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Group & Day Activities Table + Nightingale Experience */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-[#E4E4E0] bg-white overflow-hidden">
          <div className="bg-[#1B4332] px-5 py-3 text-white">
            <h3 className="text-sm font-bold">Group &amp; Day Activities · Bar-b-q · Chuapara Club</h3>
          </div>
          <div className="divide-y divide-[#E4E4E0] text-xs tabular-nums">
            {activityCatalog.map((act) => (
              <div key={act.id} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div>
                  <div className="font-semibold text-[#141C17]">{act.name}</div>
                  {act.notes && <div className="text-[11px] text-[#556159]">{act.notes}</div>}
                </div>
                <span className="font-[family-name:var(--font-mono)] font-semibold text-[#1B4332] shrink-0">
                  {act.rateLabel}
                </span>
              </div>
            ))}
            <div className="px-4 py-3 bg-[#FAFAF8] text-[11px] text-[#556159] space-y-1">
              <div>• <strong>Children below 5 years:</strong> Stay complimentary (max 1 per room).</div>
              <div>• <strong>Pick-up &amp; drop services:</strong> Available at an additional charge (airport / railway station / sightseeing).</div>
              <div>• <strong>Chuapara Club:</strong> Board games, Pool, Squash, Badminton — Rs. 1,000 for a party of 4 for 2 hours. Pre-book to celebrate any special occasion.</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-[#E4E4E0] bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#1B4332]">
              <Sparkles className="h-4 w-4" />
              <h3 className="text-sm font-bold text-[#141C17]">The Nightingale Experience (Included)</h3>
            </div>
            <ul className="space-y-2 text-xs text-[#556159]">
              {NIGHTINGALE_EXPERIENCE_INCLUSIONS.map((inc) => (
                <li key={inc} className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1B4332] shrink-0 mt-0.5" />
                  <span>{inc}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#E4E4E0] bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#B45309]">
              <ShieldAlert className="h-4 w-4" />
              <h3 className="text-sm font-bold text-[#141C17]">Estate Rules &amp; Safety Guidance</h3>
            </div>
            <ul className="space-y-2 text-xs text-[#556159]">
              {ESTATE_RULES.map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <span className="text-[#1B4332] font-bold">·</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 3. Official Cancellation Policy & Beneficiary Bank Transfer Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#1B4332]">
            <ShieldCheck className="h-5 w-5" />
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#141C17]">
              Official Cancellation Policy
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {CANCELLATION_POLICY_TIERS.map((tier) => (
              <div
                key={tier.window}
                className="rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] p-3.5 text-xs"
              >
                <div className="font-semibold text-[#141C17]">{tier.window}</div>
                <div
                  className={`mt-1 font-[family-name:var(--font-mono)] text-sm font-bold ${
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

        <div className="lg:col-span-5 rounded-xl border border-[#E4E4E0] bg-white p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#1B4332]">
            <Building2 className="h-5 w-5" />
            <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#141C17]">
              Direct Bank Transfer (NEFT / RTGS / IMPS)
            </h3>
          </div>
          <p className="text-xs text-[#556159]">
            100% advance payment is required to confirm your reservation through our Kolkata Head Office. You may pay via Razorpay, Direct UPI QR, or Bank Transfer:
          </p>
          <dl className="space-y-1.5 text-xs border-t border-[#E4E4E0] pt-3">
            <div className="flex justify-between gap-2">
              <dt className="text-[#556159]">Beneficiary Name</dt>
              <dd className="font-semibold text-[#141C17] text-right">{bank.accountName}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#556159]">Account Number</dt>
              <dd className="font-[family-name:var(--font-mono)] font-bold text-[#1B4332]">{bank.accountNumber}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#556159]">Bank &amp; Branch</dt>
              <dd className="text-[#141C17] text-right">{bank.bankName} — {bank.branchName}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#556159]">IFSC Code</dt>
              <dd className="font-[family-name:var(--font-mono)] font-bold text-[#1B4332]">{bank.ifscCode}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
