'use client';

import React from 'react';
import { Car, Flame, Sparkles, Utensils } from 'lucide-react';
import {
  ADDON_CATALOG,
  COMPLIMENTARY_EXPERIENCES_CATALOG,
  formatInr,
  type BookingAddOnSelection,
} from '@/lib/booking-engine';

interface AddOnsConfiguratorProps {
  selectedExperiences: string[];
  onToggleExperience: (id: string) => void;
  addOnSelections: Record<string, BookingAddOnSelection>;
  onUpdateAddOn: (
    id: string,
    quantity: number,
    variant?: 'STANDARD' | 'GRAND'
  ) => void;
  pickupDropRequested: boolean;
  onTogglePickupDrop: (checked: boolean) => void;
  dietaryPreference: string;
  onChangeDietary: (val: string) => void;
  specialOccasion: string;
  onChangeOccasion: (val: string) => void;
}

export default function AddOnsConfigurator({
  selectedExperiences,
  onToggleExperience,
  addOnSelections,
  onUpdateAddOn,
  pickupDropRequested,
  onTogglePickupDrop,
  dietaryPreference,
  onChangeDietary,
  specialOccasion,
  onChangeOccasion,
}: AddOnsConfiguratorProps) {
  const foodItems = ADDON_CATALOG.filter((i) => i.category === 'FOOD');
  const activityItems = ADDON_CATALOG.filter((i) => i.category === 'ACTIVITY');

  return (
    <div className="space-y-6 pt-3 border-t border-[#E4E4E0]">
      {/* 1. Tea Tourism Experiences — Introductory Offer Complimentary */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#1B4332]" />
            <h3 className="text-sm font-bold text-[#141C17]">
              Tea Tourism Experiences (Introductory Offer — Complimentary)
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-[#166534]">Rs. 0 / Included</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {COMPLIMENTARY_EXPERIENCES_CATALOG.map((exp) => {
            const checked = selectedExperiences.includes(exp.id);
            return (
              <label
                key={exp.id}
                className={`flex items-start gap-2.5 rounded-lg border p-3 cursor-pointer transition-colors ${
                  checked
                    ? 'border-[#1B4332] bg-[#F2F4F0]'
                    : 'border-[#E4E4E0] bg-white hover:bg-[#FAFAF8]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleExperience(exp.id)}
                  className="mt-0.5 h-4 w-4 accent-[#1B4332] rounded"
                />
                <div className="min-w-0 flex-1 text-xs">
                  <div className="font-semibold text-[#141C17] leading-snug">
                    {exp.name}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="line-through text-[#8A948D]">
                      {exp.originalRateLabel}
                    </span>
                    <span className="font-semibold text-[#166534]">Complimentary</span>
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* 2. Additional Food */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Utensils className="h-4 w-4 text-[#1B4332]" />
          <h3 className="text-sm font-bold text-[#141C17]">
            Additional Food (Optional Add-On)
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {foodItems.map((item) => {
            const currentQty = addOnSelections[item.id]?.quantity || 0;
            return (
              <div
                key={item.id}
                className={`rounded-lg border p-3 flex items-center justify-between gap-3 ${
                  currentQty > 0
                    ? 'border-[#1B4332] bg-[#F2F4F0]'
                    : 'border-[#E4E4E0] bg-white'
                }`}
              >
                <div className="min-w-0 text-xs">
                  <div className="font-semibold text-[#141C17]">{item.name}</div>
                  <div className="font-[family-name:var(--font-mono)] text-[11px] text-[#556159]">
                    {item.rateLabel}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Decrease ${item.name}`}
                    onClick={() => onUpdateAddOn(item.id, Math.max(0, currentQty - 1))}
                    className="h-7 w-7 rounded border border-[#E4E4E0] bg-white text-sm font-semibold hover:bg-[#FAFAF8] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-xs font-bold tabular-nums">
                    {currentQty}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase ${item.name}`}
                    onClick={() => onUpdateAddOn(item.id, Math.min(30, currentQty + 1))}
                    className="h-7 w-7 rounded border border-[#E4E4E0] bg-white text-sm font-semibold hover:bg-[#FAFAF8] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Group & Day Activities + BBQ + Chuapara Club */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-[#1B4332]" />
          <h3 className="text-sm font-bold text-[#141C17]">
            Group &amp; Day Activities, Bar-b-q &amp; Chuapara Club
          </h3>
        </div>
        <div className="space-y-2">
          {activityItems.map((item) => {
            const sel = addOnSelections[item.id];
            const currentQty = sel?.quantity || 0;
            const currentVariant = sel?.variant || 'STANDARD';
            const isBbq = item.id === 'act_bbq';
            const isCultural = item.id === 'act_cultural_programme';

            const linePreview =
              currentQty <= 0
                ? 0
                : isBbq
                  ? item.basePrice +
                    Math.max(0, Math.max(2, currentQty) - 2) *
                      (item.extraPersonPrice || 1000)
                  : isCultural
                    ? (currentVariant === 'GRAND' && item.grandPrice
                        ? item.grandPrice
                        : item.basePrice) * currentQty
                    : item.basePrice * currentQty;

            return (
              <div
                key={item.id}
                className={`rounded-lg border p-3.5 transition-colors ${
                  currentQty > 0
                    ? 'border-[#1B4332] bg-[#F2F4F0]'
                    : 'border-[#E4E4E0] bg-white'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 text-xs">
                    <div className="font-semibold text-[#141C17]">{item.name}</div>
                    <div className="mt-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[#1B4332] font-medium">
                      {item.rateLabel}
                    </div>
                    {item.notes && (
                      <div className="mt-0.5 text-[11px] text-[#556159]">{item.notes}</div>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {isCultural && (
                      <select
                        aria-label="Cultural programme tier"
                        value={currentVariant}
                        onChange={(e) =>
                          onUpdateAddOn(
                            item.id,
                            currentQty > 0 ? currentQty : 1,
                            e.target.value === 'GRAND' ? 'GRAND' : 'STANDARD'
                          )
                        }
                        className="rounded border border-[#E4E4E0] bg-white px-2 py-1 text-[11px] font-medium"
                      >
                        <option value="STANDARD">Standard (₹6,000)</option>
                        <option value="GRAND">Grand (₹8,000)</option>
                      </select>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name}`}
                        onClick={() => {
                          if (isBbq) {
                            onUpdateAddOn(item.id, currentQty <= 2 ? 0 : currentQty - 1);
                          } else {
                            onUpdateAddOn(item.id, Math.max(0, currentQty - 1), currentVariant);
                          }
                        }}
                        className="h-7 w-7 rounded border border-[#E4E4E0] bg-white text-sm font-semibold hover:bg-[#FAFAF8] cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-7 text-center text-xs font-bold tabular-nums">
                        {currentQty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name}`}
                        onClick={() => {
                          if (isBbq) {
                            onUpdateAddOn(item.id, currentQty === 0 ? 2 : Math.min(20, currentQty + 1));
                          } else {
                            onUpdateAddOn(item.id, Math.min(20, currentQty + 1), currentVariant);
                          }
                        }}
                        className="h-7 w-7 rounded border border-[#E4E4E0] bg-white text-sm font-semibold hover:bg-[#FAFAF8] cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    {currentQty > 0 && (
                      <span className="w-20 text-right font-[family-name:var(--font-mono)] text-xs font-bold text-[#1B4332] tabular-nums">
                        {formatInr(linePreview)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Pick-up & Drop, Special Occasion & Dietary Preferences */}
      <div className="space-y-3 pt-2 border-t border-[#F2F4F0]">
        <label className="flex items-start gap-2.5 rounded-lg border border-[#E4E4E0] bg-[#FAFAF8] p-3 cursor-pointer">
          <input
            type="checkbox"
            checked={pickupDropRequested}
            onChange={(e) => onTogglePickupDrop(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#1B4332] rounded"
          />
          <div className="text-xs">
            <div className="font-semibold text-[#141C17] inline-flex items-center gap-1.5">
              <Car className="h-3.5 w-3.5 text-[#1B4332]" />
              Request Airport / Railway Station Pick-up &amp; Drop Service
            </div>
            <p className="mt-0.5 text-[11px] text-[#556159]">
              Available at an additional charge (Bagdogra / NJP / Alipurduar / Chalsa / Kalchini — arranged by Head Office &amp; billed as per actual).
            </p>
          </div>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="guest-dietary"
              className="block text-xs font-semibold text-[#556159] mb-1"
            >
              Food Preferences / Allergies (Optional)
            </label>
            <input
              id="guest-dietary"
              type="text"
              value={dietaryPreference}
              onChange={(e) => onChangeDietary(e.target.value)}
              placeholder="e.g. Pure Veg, Jain meal, nut allergy..."
              className="w-full rounded-lg border border-[#E4E4E0] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label
              htmlFor="guest-occasion"
              className="block text-xs font-semibold text-[#556159] mb-1"
            >
              Pre-book Special Occasion (Optional)
            </label>
            <input
              id="guest-occasion"
              type="text"
              value={specialOccasion}
              onChange={(e) => onChangeOccasion(e.target.value)}
              placeholder="e.g. Birthday, Anniversary, Chuapara Club celebration"
              className="w-full rounded-lg border border-[#E4E4E0] px-3 py-2 text-xs"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
