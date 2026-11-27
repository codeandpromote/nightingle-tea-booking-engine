export type MealPlan = 'MAP' | 'ALL_MEALS';

export type PaymentMethod = 'RAZORPAY' | 'MANUAL_UPI';

export type BookingStatus =
  | 'AWAITING_PAYMENT'
  | 'PENDING_VERIFICATION'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'CANCELLED'
  | 'EXPIRED';

export interface RoomCategory {
  id: string;
  estateId: string;
  name: string;
  unitLabels: string[];
  totalUnits: number;
  mapRate: number;
  allMealsRate: number;
  bedType: string;
  isActive: boolean;
}

export interface Estate {
  id: string;
  slug: 'mateli' | 'jainti' | 'chuapara' | string;
  name: string;
  subtitle: string;
  location: string;
  distanceFromAirport: string;
  nearestStation: string;
  accommodationType: string;
  totalRooms: number;
  roomCategories?: RoomCategory[];
  maxAdultsPerRoom: number;
  maxChildrenPerRoom: number;
  mapBaseRate: number;
  allMealsBaseRate: number;
  extraAdultMapRate: number;
  extraAdultAllMealsRate: number;
  child5to12MapRate: number;
  child5to12AllMealsRate: number;
  amenities: string[];
  nearbyAttractions: string[];
  imageUrl: string;
  isActive: boolean;
}

export interface InventoryOverride {
  id: string;
  estateId: string;
  date: string; // YYYY-MM-DD
  isBlocked: boolean;
  blockReason?: string;
  customTotalRooms?: number | null;
  minStay?: number;
  mapRateOverride?: number | null;
  allMealsRateOverride?: number | null;
}

export type CheckoutMode = 'GUEST' | 'ACCOUNT';

export type AddOnCategory = 'FOOD' | 'ACTIVITY';

export interface BookingAddOnSelection {
  id: string;
  quantity: number;
  variant?: 'STANDARD' | 'GRAND';
}

export interface CalculatedAddOnLine {
  id: string;
  category: AddOnCategory;
  name: string;
  unitDescription: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface ComplimentaryExperienceItem {
  id: string;
  name: string;
  originalRateLabel: string;
  description: string;
}

export interface AddOnCatalogItem {
  id: string;
  category: AddOnCategory;
  name: string;
  rateLabel: string;
  unitLabel: string;
  basePrice: number;
  grandPrice?: number;
  extraPersonPrice?: number;
  basePersonsIncluded?: number;
  notes?: string;
}

export interface CancellationEvaluation {
  eligible: boolean;
  reasonIfIneligible?: string;
  hoursBeforeCheckIn: number;
  refundPercentage: 100 | 50 | 0;
  refundAmount: number;
  deductionAmount: number;
  tierCode: 'SEVEN_DAYS_PLUS' | 'FORTY_EIGHT_HOURS_PLUS' | 'UNDER_48_HOURS' | 'UNPAID_HOLD';
  tierLabel: string;
  policySummary: string;
}

export interface GuestUserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  passwordHash: string;
  createdAt: string;
}

export interface GuestUserPublic {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  createdAt: string;
}

export interface AdminNotification {
  id: string;
  type: 'GUEST_CANCELLATION' | 'NEW_BOOKING' | 'UPI_SUBMITTED';
  bookingRef: string;
  title: string;
  message: string;
  guestName: string;
  guestEmail?: string;
  estateName: string;
  refundPercentage?: number;
  refundAmount?: number;
  cancellationReason?: string;
  isRead: boolean;
  createdAt: string;
}

export interface BankAccountDetails {
  accountName: string;
  accountNumber: string;
  bankName: string;
  branchName: string;
  ifscCode: string;
}

export const COMPLIMENTARY_EXPERIENCES_CATALOG: ComplimentaryExperienceItem[] = [
  {
    id: 'exp_garden_walk',
    name: 'Guided Tea Garden Walk',
    originalRateLabel: 'Rs. 300 / person',
    description: 'Guided morning or afternoon walk across lush heritage tea sections.',
  },
  {
    id: 'exp_factory_visit',
    name: 'Tea Factory Visit',
    originalRateLabel: 'Rs. 400 / person',
    description: 'Behind-the-scenes processing tour from withering to grading.',
  },
  {
    id: 'exp_tea_tasting',
    name: 'Tea Tasting Session',
    originalRateLabel: 'Rs. 350 / person',
    description: 'Curated single-estate Dooars tasting led by estate tea makers.',
  },
  {
    id: 'exp_tea_plucking',
    name: 'Tea Plucking Experience',
    originalRateLabel: 'Rs. 500 / person',
    description: 'Hands-on two-leaves-and-a-bud plucking with garden staff.',
  },
  {
    id: 'exp_complete_tea',
    name: 'Complete Tea Experience (Walk + Plucking + Factory + Tasting)',
    originalRateLabel: 'Rs. 1,000 / person',
    description: 'Full curated leaf-to-cup trail included under the Introductory Offer.',
  },
];

export const ADDON_CATALOG: AddOnCatalogItem[] = [
  {
    id: 'food_main_meal',
    category: 'FOOD',
    name: 'Additional Main Meal (Lunch / Dinner)',
    rateLabel: 'Rs. 750 / person',
    unitLabel: 'person-meals',
    basePrice: 750,
    notes: 'Add extra lunch or dinner servings beyond your selected meal plan.',
  },
  {
    id: 'food_extra_breakfast',
    category: 'FOOD',
    name: 'Additional Breakfast',
    rateLabel: 'Rs. 450 / person',
    unitLabel: 'person-meals',
    basePrice: 450,
    notes: 'Extra breakfast servings for day guests or early arrivals.',
  },
  {
    id: 'act_bonfire',
    category: 'ACTIVITY',
    name: 'Bonfire Evening',
    rateLabel: 'Rs. 2,500 / group',
    unitLabel: 'evening(s)',
    basePrice: 2500,
    notes: 'Private lawn bonfire setup at the bungalow courtyard.',
  },
  {
    id: 'act_cultural_programme',
    category: 'ACTIVITY',
    name: 'Tribal / Local Cultural Programme',
    rateLabel: 'Rs. 6,000 – 8,000 / group',
    unitLabel: 'group session(s)',
    basePrice: 6000,
    grandPrice: 8000,
    notes: 'Standard troupe (Rs. 6,000) or Grand ensemble (Rs. 8,000).',
  },
  {
    id: 'act_picnic_day_visitor',
    category: 'ACTIVITY',
    name: 'Picnic / Day Visitor Package with Lunch',
    rateLabel: 'Rs. 1,500 / person',
    unitLabel: 'person(s)',
    basePrice: 1500,
    notes: 'Ideal for accompanying non-staying day visitors.',
  },
  {
    id: 'act_full_day_tea_package',
    category: 'ACTIVITY',
    name: 'Full Day Tea Tourism Package with Lunch',
    rateLabel: 'Rs. 2,000 / person',
    unitLabel: 'person(s)',
    basePrice: 2000,
    notes: 'Complete day excursion across garden, factory, tasting, and estate lunch.',
  },
  {
    id: 'act_bbq',
    category: 'ACTIVITY',
    name: 'Bar-b-q Arrangement',
    rateLabel: 'Rs. 2,500 for 2 adults (+Rs. 1,000 / extra pax)',
    unitLabel: 'total adults',
    basePrice: 2500,
    basePersonsIncluded: 2,
    extraPersonPrice: 1000,
    notes: 'Minimum 2 adults billed at Rs. 2,500; each additional adult adds Rs. 1,000.',
  },
  {
    id: 'act_chuapara_club',
    category: 'ACTIVITY',
    name: 'Chuapara Club Access (Board Games, Pool, Squash, Badminton)',
    rateLabel: 'Rs. 1,000 / party of 4 for 2 hours',
    unitLabel: '2-hr slot(s)',
    basePrice: 1000,
    notes: 'Pre-book to enjoy heritage club facilities or celebrate a special occasion.',
  },
];

export const NIGHTINGALE_EXPERIENCE_INCLUSIONS: string[] = [
  'Welcome drink upon arrival at the heritage bungalow.',
  'Morning tea served on the verandah overlooking mist-covered gardens.',
  'Behind-the-scenes Tea Factory & Tea Garden access.',
  "Evening drive to Managers' Bungalow (subject to estate manager's safety approval based on weather & wildlife).",
  'Pre-booking support for Birthdays, Anniversaries & custom dietary/allergy preferences.',
];

export const ESTATE_RULES: string[] = [
  '"No Loud Music" policy to preserve garden serenity and wildlife safety.',
  'Please coordinate with the Estate Manager before stepping outside the bungalow/cottage campus.',
  'Stepping outside cottages before sunrise or after sunset is strongly discouraged for guest safety.',
  'Children below 5 years stay complimentary when sharing parents\' room (maximum 1 per room).',
  '100% advance payment is required to secure reservations through our Kolkata Head Office.',
];

export const CANCELLATION_POLICY_TIERS = [
  {
    window: '7 Days or More Before Check-in',
    refundLabel: '100% Refundable',
    refundPercentage: 100 as const,
    detail: 'Full refund of booking amount when cancelled at least 7 days (168 hours) prior to arrival.',
  },
  {
    window: '48 Hours to 7 Days Before Check-in',
    refundLabel: '50% Refundable',
    refundPercentage: 50 as const,
    detail: '50% of booking amount refunded when cancelled between 48 hours and 7 days prior to arrival.',
  },
  {
    window: 'Under 48 Hours / Within 12 Hours of Arrival',
    refundLabel: 'Non-Refundable (0%)',
    refundPercentage: 0 as const,
    detail: 'No refund for cancellations within 48 hours (including within 12 hours of arrival) or no-shows.',
  },
];

export interface Booking {
  id: string;
  bookingRef: string;
  userId?: string;
  checkoutMode?: CheckoutMode;
  estateId: string;
  estateName: string;
  roomTypeId?: string;
  roomTypeName?: string;
  roomSummary: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  nights: number;
  roomsCount: number;
  adults: number;
  children5to12: number;
  childrenUnder5: number;
  mealPlan: MealPlan;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  guestCity: string;
  idProofType?: string;
  specialRequests?: string;
  dietaryPreference?: string;
  specialOccasion?: string;
  pickupDropRequested?: boolean;
  complimentaryExperiences?: string[];
  addOns?: CalculatedAddOnLine[];
  addOnsTotal?: number;
  baseRoomTotal: number;
  extraAdultTotal: number;
  childTotal: number;
  gstAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  upiUtr?: string;
  upiProofDataUrl?: string;
  upiProofFileName?: string;
  holdExpiresAt?: string | null;
  sourceChannel: 'PORTAL' | 'MAIN_SITE_LINK' | 'ADMIN_MANUAL';
  adminNotes?: string;
  cancelledAt?: string;
  cancelledBy?: string;
  cancellationReason?: string;
  refundPercentage?: number;
  refundAmount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  targetRef: string;
  details: string;
  createdAt: string;
}

export interface SystemSettings {
  brandName: string;
  primaryDomain: string;
  bookingSubdomain: string;
  upiId: string;
  upiMerchantName: string;
  holdTtlMinutes: number;
  gstPercentage: number;
  razorpayEnabled: boolean;
  razorpayKeyId: string;
  manualUpiEnabled: boolean;
  supportPhone: string;
  supportEmail: string;
  bankDetails?: BankAccountDetails;
}

export interface DailyAvailability {
  date: string;
  totalRooms: number;
  bookedRooms: number;
  heldRooms: number;
  availableRooms: number;
  isBlocked: boolean;
  blockReason?: string;
  minStay: number;
  effectiveMapRate: number;
  effectiveAllMealsRate: number;
}

export interface TariffBreakdown {
  nights: number;
  nightDates: string[];
  roomsCount: number;
  includedAdults: number;
  extraAdults: number;
  children5to12: number;
  childrenUnder5: number;
  mealPlan: MealPlan;
  nightlyRoomRates: { date: string; ratePerRoom: number; subtotal: number }[];
  baseRoomTotal: number;
  extraAdultRatePerNight: number;
  extraAdultTotal: number;
  childRatePerNight: number;
  childTotal: number;
  addOnsBreakdown: CalculatedAddOnLine[];
  addOnsTotal: number;
  subtotal: number;
  gstPercentage: number;
  gstAmount: number;
  totalAmount: number;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseIsoDateUtc(dateStr: string): Date {
  if (!DATE_RE.test(dateStr)) {
    throw new Error(`Invalid date format "${dateStr}". Expected YYYY-MM-DD.`);
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    throw new Error(`Calendar date "${dateStr}" does not exist.`);
  }
  return dt;
}

export function formatIsoDateUtc(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(dateStr: string, days: number): string {
  const dt = parseIsoDateUtc(dateStr);
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatIsoDateUtc(dt);
}

export function enumerateStayNights(checkIn: string, checkOut: string): string[] {
  const start = parseIsoDateUtc(checkIn);
  const end = parseIsoDateUtc(checkOut);
  const diffDays = Math.round((end.getTime() - start.getTime()) / 86400000);
  if (diffDays <= 0) {
    throw new Error('Check-out date must be at least 1 night after check-in.');
  }
  if (diffDays > 30) {
    throw new Error('Maximum online stay length is 30 nights. Contact estate desk for longer stays.');
  }
  const nights: string[] = [];
  for (let i = 0; i < diffDays; i++) {
    nights.push(addDaysIso(checkIn, i));
  }
  return nights;
}

export function isBookingOccupyingInventory(
  booking: Pick<Booking, 'status' | 'holdExpiresAt'>,
  nowIso: string
): boolean {
  if (booking.status === 'CONFIRMED' || booking.status === 'CHECKED_IN') {
    return true;
  }
  if (
    booking.status === 'PENDING_VERIFICATION' ||
    booking.status === 'AWAITING_PAYMENT'
  ) {
    if (!booking.holdExpiresAt) {
      return booking.status === 'PENDING_VERIFICATION';
    }
    return new Date(booking.holdExpiresAt).getTime() > new Date(nowIso).getTime();
  }
  return false;
}

export function getEstateTotalRooms(estate: Estate): number {
  if (estate.roomCategories && estate.roomCategories.length > 0) {
    return estate.roomCategories
      .filter((rc) => rc.isActive)
      .reduce((sum, rc) => sum + Math.max(0, rc.totalUnits), 0);
  }
  return Math.max(0, estate.totalRooms);
}

export interface RoomCategoryAvailability {
  roomCategory: RoomCategory;
  availableUnits: number;
  bookedUnits: number;
  heldUnits: number;
}

export interface StaySearchSummary {
  estate: Estate;
  nights: number;
  minAvailableRooms: number;
  maxTotalRooms: number;
  isBlocked: boolean;
  blockReason?: string;
  minStayRequired: number;
  categoryAvailability: RoomCategoryAvailability[];
}

export function computeDailyAvailability(
  estate: Estate,
  startDate: string,
  days: number,
  bookings: Booking[],
  overrides: InventoryOverride[],
  nowIso: string
): DailyAvailability[] {
  const overrideMap = new Map<string, InventoryOverride>();
  for (const ov of overrides) {
    if (ov.estateId === estate.id) {
      overrideMap.set(ov.date, ov);
    }
  }

  const estateBookings = bookings.filter(
    (b) => b.estateId === estate.id && isBookingOccupyingInventory(b, nowIso)
  );
  const baseEstateRooms = getEstateTotalRooms(estate);

  const result: DailyAvailability[] = [];
  for (let i = 0; i < days; i++) {
    const date = addDaysIso(startDate, i);
    const ov = overrideMap.get(date);
    const totalRooms =
      ov?.customTotalRooms !== undefined && ov.customTotalRooms !== null
        ? Math.max(0, ov.customTotalRooms)
        : baseEstateRooms;
    const isBlocked = Boolean(ov?.isBlocked);

    let bookedRooms = 0;
    let heldRooms = 0;
    for (const b of estateBookings) {
      if (date >= b.checkIn && date < b.checkOut) {
        if (b.status === 'CONFIRMED' || b.status === 'CHECKED_IN') {
          bookedRooms += b.roomsCount;
        } else {
          heldRooms += b.roomsCount;
        }
      }
    }

    const availableRooms = isBlocked
      ? 0
      : Math.max(0, totalRooms - bookedRooms - heldRooms);

    result.push({
      date,
      totalRooms,
      bookedRooms,
      heldRooms,
      availableRooms,
      isBlocked,
      blockReason: ov?.blockReason,
      minStay: ov?.minStay && ov.minStay > 1 ? ov.minStay : 1,
      effectiveMapRate:
        ov?.mapRateOverride !== undefined && ov.mapRateOverride !== null
          ? ov.mapRateOverride
          : estate.mapBaseRate,
      effectiveAllMealsRate:
        ov?.allMealsRateOverride !== undefined && ov.allMealsRateOverride !== null
          ? ov.allMealsRateOverride
          : estate.allMealsBaseRate,
    });
  }

  return result;
}

export function computeEstateSearchAvailability(
  estate: Estate,
  checkIn: string,
  checkOut: string,
  bookings: Booking[],
  overrides: InventoryOverride[],
  nowIso: string
): StaySearchSummary {
  const nights = enumerateStayNights(checkIn, checkOut);
  const daily = computeDailyAvailability(
    estate,
    checkIn,
    nights.length,
    bookings,
    overrides,
    nowIso
  );

  const blockedDay = daily.find((d) => d.isBlocked);
  const minAvailableRooms = daily.reduce(
    (min, d) => Math.min(min, d.availableRooms),
    Number.POSITIVE_INFINITY
  );
  const maxTotalRooms = daily.reduce((max, d) => Math.max(max, d.totalRooms), 0);
  const minStayRequired = daily[0]?.minStay || 1;

  const estateBookings = bookings.filter(
    (b) => b.estateId === estate.id && isBookingOccupyingInventory(b, nowIso)
  );

  const categoryAvailability: RoomCategoryAvailability[] = (
    estate.roomCategories || []
  ).map((rc) => {
    if (!rc.isActive || blockedDay || !estate.isActive) {
      return {
        roomCategory: rc,
        availableUnits: 0,
        bookedUnits: 0,
        heldUnits: 0,
      };
    }

    let worstBooked = 0;
    let worstHeld = 0;
    let minCatOpen = rc.totalUnits;

    for (const date of nights) {
      let catBooked = 0;
      let catHeld = 0;
      for (const b of estateBookings) {
        if (date >= b.checkIn && date < b.checkOut && b.roomTypeId === rc.id) {
          if (b.status === 'CONFIRMED' || b.status === 'CHECKED_IN') {
            catBooked += b.roomsCount;
          } else {
            catHeld += b.roomsCount;
          }
        }
      }
      worstBooked = Math.max(worstBooked, catBooked);
      worstHeld = Math.max(worstHeld, catHeld);
      const dayOpen = Math.max(0, rc.totalUnits - catBooked - catHeld);
      minCatOpen = Math.min(minCatOpen, dayOpen);
    }

    const cappedOpen = Math.min(
      minCatOpen,
      Number.isFinite(minAvailableRooms) ? minAvailableRooms : 0
    );

    return {
      roomCategory: rc,
      availableUnits: Math.max(0, cappedOpen),
      bookedUnits: worstBooked,
      heldUnits: worstHeld,
    };
  });

  return {
    estate,
    nights: nights.length,
    minAvailableRooms: Number.isFinite(minAvailableRooms) ? minAvailableRooms : 0,
    maxTotalRooms,
    isBlocked: Boolean(blockedDay),
    blockReason: blockedDay?.blockReason,
    minStayRequired,
    categoryAvailability,
  };
}

export function validateStayAvailability(
  estate: Estate,
  checkIn: string,
  checkOut: string,
  roomsRequested: number,
  bookings: Booking[],
  overrides: InventoryOverride[],
  nowIso: string,
  roomTypeId?: string
): { valid: boolean; reason?: string; nights: string[]; daily: DailyAvailability[] } {
  if (!estate.isActive) {
    return {
      valid: false,
      reason: `${estate.name} is currently closed for online reservations.`,
      nights: [],
      daily: [],
    };
  }
  if (roomsRequested < 1) {
    return { valid: false, reason: 'Select at least 1 room or cottage.', nights: [], daily: [] };
  }

  let nights: string[];
  try {
    nights = enumerateStayNights(checkIn, checkOut);
  } catch (err) {
    return {
      valid: false,
      reason: err instanceof Error ? err.message : 'Invalid dates selected.',
      nights: [],
      daily: [],
    };
  }

  const daily = computeDailyAvailability(
    estate,
    checkIn,
    nights.length,
    bookings,
    overrides,
    nowIso
  );

  const checkInDay = daily[0];
  if (checkInDay && nights.length < checkInDay.minStay) {
    return {
      valid: false,
      reason: `Minimum stay of ${checkInDay.minStay} nights is required for check-in on ${checkIn}.`,
      nights,
      daily,
    };
  }

  for (const day of daily) {
    if (day.isBlocked) {
      return {
        valid: false,
        reason: `${estate.name} is unavailable on ${day.date}${day.blockReason ? ` (${day.blockReason})` : ''}.`,
        nights,
        daily,
      };
    }
    if (day.availableRooms < roomsRequested) {
      return {
        valid: false,
        reason: `Only ${day.availableRooms} room(s) remaining on ${day.date} at ${estate.name}.`,
        nights,
        daily,
      };
    }
  }

  if (roomTypeId && estate.roomCategories && estate.roomCategories.length > 0) {
    const rc = estate.roomCategories.find((r) => r.id === roomTypeId);
    if (!rc || !rc.isActive) {
      return {
        valid: false,
        reason: 'Selected room category is currently out of service.',
        nights,
        daily,
      };
    }
    const estateBookings = bookings.filter(
      (b) => b.estateId === estate.id && b.roomTypeId === rc.id && isBookingOccupyingInventory(b, nowIso)
    );
    for (const d of nights) {
      const usedInCategory = estateBookings
        .filter((b) => d >= b.checkIn && d < b.checkOut)
        .reduce((sum, b) => sum + b.roomsCount, 0);
      const openInCat = Math.max(0, rc.totalUnits - usedInCategory);
      if (openInCat < roomsRequested) {
        return {
          valid: false,
          reason: `Only ${openInCat} ${rc.name} unit(s) remaining on ${d}.`,
          nights,
          daily,
        };
      }
    }
  }

  return { valid: true, nights, daily };
}

export function calculateAddOns(selections: BookingAddOnSelection[] = []): {
  lines: CalculatedAddOnLine[];
  total: number;
} {
  const catalogById = new Map<string, AddOnCatalogItem>(
    ADDON_CATALOG.map((item) => [item.id, item])
  );
  const lines: CalculatedAddOnLine[] = [];

  for (const sel of selections) {
    const qty = Math.floor(Number(sel.quantity || 0));
    if (qty <= 0) continue;
    const item = catalogById.get(sel.id);
    if (!item) continue;

    if (item.id === 'act_bbq') {
      const included = item.basePersonsIncluded ?? 2;
      const extraPrice = item.extraPersonPrice ?? 1000;
      const billedPax = Math.max(included, qty);
      const extraPax = Math.max(0, billedPax - included);
      const lineTotal = item.basePrice + extraPax * extraPrice;
      lines.push({
        id: item.id,
        category: item.category,
        name: item.name,
        unitDescription:
          extraPax > 0
            ? `2 adults base + ${extraPax} extra pax (${billedPax} total)`
            : `${billedPax} adults (base package)`,
        quantity: billedPax,
        unitPrice: item.basePrice,
        lineTotal,
      });
      continue;
    }

    if (item.id === 'act_cultural_programme') {
      const isGrand = sel.variant === 'GRAND';
      const unitPrice = isGrand && item.grandPrice ? item.grandPrice : item.basePrice;
      const lineTotal = unitPrice * qty;
      lines.push({
        id: item.id,
        category: item.category,
        name: `${item.name} (${isGrand ? 'Grand Ensemble' : 'Standard Troupe'})`,
        unitDescription: `${qty} ${item.unitLabel}`,
        quantity: qty,
        unitPrice,
        lineTotal,
      });
      continue;
    }

    const lineTotal = item.basePrice * qty;
    lines.push({
      id: item.id,
      category: item.category,
      name: item.name,
      unitDescription: `${qty} × ${item.unitLabel}`,
      quantity: qty,
      unitPrice: item.basePrice,
      lineTotal,
    });
  }

  const total = lines.reduce((sum, l) => sum + l.lineTotal, 0);
  return { lines, total };
}

export function evaluateCancellationPolicy(params: {
  checkIn: string;
  totalAmount: number;
  status: BookingStatus;
  nowIso: string;
}): CancellationEvaluation {
  const { checkIn, totalAmount, status, nowIso } = params;

  if (status === 'CANCELLED') {
    return {
      eligible: false,
      reasonIfIneligible: 'This reservation has already been cancelled.',
      hoursBeforeCheckIn: 0,
      refundPercentage: 0,
      refundAmount: 0,
      deductionAmount: totalAmount,
      tierCode: 'UNDER_48_HOURS',
      tierLabel: 'Already Cancelled',
      policySummary: 'Reservation is already cancelled.',
    };
  }
  if (status === 'CHECKED_IN' || status === 'EXPIRED') {
    return {
      eligible: false,
      reasonIfIneligible:
        status === 'CHECKED_IN'
          ? 'Checked-in stays cannot be cancelled online. Please contact the Estate Manager.'
          : 'Expired reservation holds cannot be cancelled.',
      hoursBeforeCheckIn: 0,
      refundPercentage: 0,
      refundAmount: 0,
      deductionAmount: totalAmount,
      tierCode: 'UNDER_48_HOURS',
      tierLabel: status === 'CHECKED_IN' ? 'Checked In' : 'Expired Hold',
      policySummary: 'Not eligible for online cancellation.',
    };
  }

  // Standard Dooars estate check-in time: 12:00 PM IST (06:30 UTC) on check-in date
  parseIsoDateUtc(checkIn);
  const checkInNoonIstUtcMs = new Date(`${checkIn}T06:30:00.000Z`).getTime();
  const nowMs = new Date(nowIso).getTime();
  const hoursBeforeCheckIn = Number(
    ((checkInNoonIstUtcMs - nowMs) / 3600000).toFixed(1)
  );

  if (status === 'AWAITING_PAYMENT') {
    return {
      eligible: true,
      hoursBeforeCheckIn,
      refundPercentage: 100,
      refundAmount: 0,
      deductionAmount: 0,
      tierCode: 'UNPAID_HOLD',
      tierLabel: 'Unpaid Hold Release · No Charge',
      policySummary: 'No payment was captured yet. Cancelling releases your room hold immediately.',
    };
  }

  if (hoursBeforeCheckIn >= 168) {
    return {
      eligible: true,
      hoursBeforeCheckIn,
      refundPercentage: 100,
      refundAmount: totalAmount,
      deductionAmount: 0,
      tierCode: 'SEVEN_DAYS_PLUS',
      tierLabel: '7+ Days Before Check-in · 100% Refundable',
      policySummary: 'Full 100% refund eligible under Nightingale Tea Tourism Cancellation Policy.',
    };
  }

  if (hoursBeforeCheckIn >= 48) {
    const refundAmount = Math.round(totalAmount * 0.5);
    return {
      eligible: true,
      hoursBeforeCheckIn,
      refundPercentage: 50,
      refundAmount,
      deductionAmount: totalAmount - refundAmount,
      tierCode: 'FORTY_EIGHT_HOURS_PLUS',
      tierLabel: '48 Hours – 7 Days Before Check-in · 50% Refundable',
      policySummary: '50% refund eligible (cancelled between 48 hours and 7 days prior to arrival).',
    };
  }

  const label =
    hoursBeforeCheckIn < 12
      ? 'Within 12 Hours of Arrival · Non-Refundable (0%)'
      : 'Under 48 Hours Before Check-in · Non-Refundable (0%)';

  return {
    eligible: true,
    hoursBeforeCheckIn,
    refundPercentage: 0,
    refundAmount: 0,
    deductionAmount: totalAmount,
    tierCode: 'UNDER_48_HOURS',
    tierLabel: label,
    policySummary:
      'Non-refundable under policy (less than 48 hours / within 12 hours of arrival). Room inventory will still be released.',
  };
}

export function calculateBookingTariff(params: {
  estate: Estate;
  roomCategory?: RoomCategory;
  checkIn: string;
  checkOut: string;
  roomsCount: number;
  adults: number;
  children5to12: number;
  childrenUnder5: number;
  mealPlan: MealPlan;
  overrides?: InventoryOverride[];
  gstPercentage?: number;
  addOns?: BookingAddOnSelection[];
}): TariffBreakdown {
  const {
    estate,
    roomCategory,
    checkIn,
    checkOut,
    roomsCount,
    adults,
    children5to12,
    childrenUnder5,
    mealPlan,
    overrides = [],
    gstPercentage = 0,
    addOns = [],
  } = params;

  if (roomsCount < 1) {
    throw new Error('At least 1 room must be selected.');
  }
  if (adults < 1) {
    throw new Error('At least 1 adult guest is required.');
  }
  if (adults > roomsCount * estate.maxAdultsPerRoom) {
    throw new Error(
      `Maximum ${estate.maxAdultsPerRoom} adults allowed per room (${roomsCount * estate.maxAdultsPerRoom} total for ${roomsCount} room(s)).`
    );
  }
  if (childrenUnder5 > roomsCount) {
    throw new Error(
      `Maximum 1 complimentary child below 5 years is permitted per room (${roomsCount} max for ${roomsCount} room(s)).`
    );
  }
  if (children5to12 + childrenUnder5 > roomsCount * estate.maxChildrenPerRoom) {
    throw new Error(
      `Maximum ${estate.maxChildrenPerRoom} children allowed per room.`
    );
  }

  const nightDates = enumerateStayNights(checkIn, checkOut);
  const nights = nightDates.length;

  const overrideByDate = new Map<string, InventoryOverride>();
  for (const ov of overrides) {
    if (ov.estateId === estate.id) {
      overrideByDate.set(ov.date, ov);
    }
  }

  const baseMapRate = roomCategory ? roomCategory.mapRate : estate.mapBaseRate;
  const baseAllMealsRate = roomCategory
    ? roomCategory.allMealsRate
    : estate.allMealsBaseRate;

  const nightlyRoomRates = nightDates.map((date) => {
    const ov = overrideByDate.get(date);
    const ratePerRoom =
      mealPlan === 'MAP'
        ? ov?.mapRateOverride ?? baseMapRate
        : ov?.allMealsRateOverride ?? baseAllMealsRate;
    return {
      date,
      ratePerRoom,
      subtotal: ratePerRoom * roomsCount,
    };
  });

  const baseRoomTotal = nightlyRoomRates.reduce((sum, n) => sum + n.subtotal, 0);

  const includedAdults = roomsCount * 2;
  const extraAdults = Math.max(0, adults - includedAdults);

  const extraAdultRatePerNight =
    mealPlan === 'MAP'
      ? estate.extraAdultMapRate
      : estate.extraAdultAllMealsRate;
  const extraAdultTotal = extraAdults * extraAdultRatePerNight * nights;

  const childRatePerNight =
    mealPlan === 'MAP'
      ? estate.child5to12MapRate
      : estate.child5to12AllMealsRate;
  const childTotal = Math.max(0, children5to12) * childRatePerNight * nights;

  const { lines: addOnsBreakdown, total: addOnsTotal } = calculateAddOns(addOns);

  const subtotal = baseRoomTotal + extraAdultTotal + childTotal + addOnsTotal;
  const gstAmount = gstPercentage > 0 ? Math.round((subtotal * gstPercentage) / 100) : 0;
  const totalAmount = subtotal + gstAmount;

  return {
    nights,
    nightDates,
    roomsCount,
    includedAdults,
    extraAdults,
    children5to12,
    childrenUnder5,
    mealPlan,
    nightlyRoomRates,
    baseRoomTotal,
    extraAdultRatePerNight,
    extraAdultTotal,
    childRatePerNight,
    childTotal,
    addOnsBreakdown,
    addOnsTotal,
    subtotal,
    gstPercentage,
    gstAmount,
    totalAmount,
  };
}

export function buildUpiPaymentUri(params: {
  upiId: string;
  merchantName: string;
  amountInr: number;
  bookingRef: string;
}): string {
  const pa = encodeURIComponent(params.upiId.trim());
  const pn = encodeURIComponent(params.merchantName.trim());
  const am = params.amountInr.toFixed(2);
  const tn = encodeURIComponent(`Nightingale Tea Stay ${params.bookingRef}`);
  return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
}

export function generateBookingReference(seqNumber: number, year = 2026): string {
  return `NTT-${year}-${String(seqNumber).padStart(4, '0')}`;
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}
