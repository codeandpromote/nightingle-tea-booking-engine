<?php
declare(strict_types=1);

namespace App\Services;

use DateTimeImmutable;
use DateTimeZone;
use InvalidArgumentException;

final class TariffService
{
    public static function enumerateNights(string $checkIn, string $checkOut): array
    {
        $tz = new DateTimeZone('UTC');
        $start = DateTimeImmutable::createFromFormat('!Y-m-d', $checkIn, $tz);
        $end = DateTimeImmutable::createFromFormat('!Y-m-d', $checkOut, $tz);

        if (!$start || $start->format('Y-m-d') !== $checkIn) {
            throw new InvalidArgumentException('Invalid check-in date format.');
        }
        if (!$end || $end->format('Y-m-d') !== $checkOut) {
            throw new InvalidArgumentException('Invalid check-out date format.');
        }

        $diff = (int) $start->diff($end)->format('%r%a');
        if ($diff <= 0) {
            throw new InvalidArgumentException('Check-out date must be at least 1 night after check-in.');
        }
        if ($diff > 30) {
            throw new InvalidArgumentException('Maximum online booking length is 30 nights.');
        }

        $nights = [];
        for ($i = 0; $i < $diff; $i++) {
            $nights[] = $start->modify("+{$i} days")->format('Y-m-d');
        }
        return $nights;
    }

    public const ADDON_CATALOG = [
        'additional-main-meal' => ['name' => 'Additional Main Meal (Lunch / Dinner)', 'rate' => 750, 'unit' => 'person'],
        'additional-breakfast' => ['name' => 'Additional Breakfast', 'rate' => 450, 'unit' => 'person'],
        'bonfire' => ['name' => 'Evening Bonfire', 'rate' => 2500, 'unit' => 'group'],
        'cultural-programme' => ['name' => 'Tribal / Local Cultural Programme', 'rate' => 6000, 'premium_rate' => 8000, 'unit' => 'group'],
        'picnic-day-visitor' => ['name' => 'Picnic / Day Visitor Package with Lunch', 'rate' => 1500, 'unit' => 'person'],
        'full-day-tea-tourism' => ['name' => 'Full Day Tea Tourism Package with Lunch', 'rate' => 2000, 'unit' => 'person'],
        'barbq-experience' => ['name' => 'Bar-b-q Setup (2 Adults + Extra Pax)', 'rate' => 2500, 'extra_rate' => 1000, 'unit' => 'pax'],
        'chuapara-club-access' => ['name' => 'Chuapara Club Access (Pool, Squash, Badminton · 4 pax / 2 hrs)', 'rate' => 1000, 'unit' => 'session'],
    ];

    public static function calculateAddOns(array $selections): array
    {
        $lines = [];
        $total = 0;
        foreach ($selections as $sel) {
            $id = trim((string) ($sel['id'] ?? ''));
            $qty = max(0, min(50, (int) ($sel['quantity'] ?? 0)));
            if ($qty <= 0 || !isset(self::ADDON_CATALOG[$id])) {
                continue;
            }
            $item = self::ADDON_CATALOG[$id];
            $tier = ($sel['tier'] ?? 'STANDARD') === 'PREMIUM' ? 'PREMIUM' : 'STANDARD';
            if ($id === 'barbq-experience') {
                $pax = max(2, $qty);
                $extra = max(0, $pax - 2);
                $subtotal = 2500 + ($extra * 1000);
                $lines[] = [
                    'id' => $id,
                    'name' => $item['name'],
                    'quantity' => $pax,
                    'unit_rate' => 2500,
                    'subtotal' => $subtotal,
                    'note' => $extra > 0 ? "₹2,500 (2 adults) + {$extra} × ₹1,000" : 'Base for 2 adults',
                ];
                $total += $subtotal;
            } elseif ($id === 'cultural-programme') {
                $unitRate = $tier === 'PREMIUM' ? 8000 : 6000;
                $subtotal = $unitRate * $qty;
                $lines[] = [
                    'id' => $id,
                    'name' => $item['name'] . ($tier === 'PREMIUM' ? ' (Grand Troupe)' : ' (Standard Troupe)'),
                    'quantity' => $qty,
                    'unit_rate' => $unitRate,
                    'subtotal' => $subtotal,
                    'tier' => $tier,
                ];
                $total += $subtotal;
            } else {
                $unitRate = (int) $item['rate'];
                $subtotal = $unitRate * $qty;
                $lines[] = [
                    'id' => $id,
                    'name' => $item['name'],
                    'quantity' => $qty,
                    'unit_rate' => $unitRate,
                    'subtotal' => $subtotal,
                ];
                $total += $subtotal;
            }
        }
        return ['lines' => $lines, 'total' => $total];
    }

    public static function evaluateCancellationPolicy(string $checkIn, string $status, int $totalAmount, ?int $nowTimestamp = null): array
    {
        if (in_array($status, ['CANCELLED', 'EXPIRED', 'CHECKED_IN'], true)) {
            return [
                'can_cancel' => false,
                'tier_label' => 'Not Eligible for Online Cancellation',
                'refund_percentage' => 0,
                'refund_amount' => 0,
                'hours_before_checkin' => 0,
                'reason' => "Bookings with status {$status} cannot be cancelled online.",
            ];
        }

        if ($status === 'AWAITING_PAYMENT') {
            return [
                'can_cancel' => true,
                'tier_label' => 'Unpaid Hold Release',
                'refund_percentage' => 100,
                'refund_amount' => 0,
                'hours_before_checkin' => 0,
                'reason' => 'Unpaid reservation hold can be cancelled immediately with no charges.',
            ];
        }

        $tz = new DateTimeZone('Asia/Kolkata');
        $checkInDt = DateTimeImmutable::createFromFormat('!Y-m-d H:i:s', $checkIn . ' 12:00:00', $tz);
        $nowTs = $nowTimestamp ?? time();
        $hoursBefore = $checkInDt ? ($checkInDt->getTimestamp() - $nowTs) / 3600 : 0;

        if ($hoursBefore >= 168) {
            return [
                'can_cancel' => true,
                'tier_label' => '7+ Days Before Check-in · 100% Refundable',
                'refund_percentage' => 100,
                'refund_amount' => $totalAmount,
                'hours_before_checkin' => round($hoursBefore, 1),
                'reason' => 'Full refund eligible per Nightingale Tea Tourism policy (7+ days before check-in).',
            ];
        }
        if ($hoursBefore >= 48) {
            return [
                'can_cancel' => true,
                'tier_label' => '48 Hours – 7 Days Before Check-in · 50% Refundable',
                'refund_percentage' => 50,
                'refund_amount' => (int) round($totalAmount * 0.5),
                'hours_before_checkin' => round($hoursBefore, 1),
                'reason' => '50% refund eligible per Nightingale Tea Tourism policy (48 hours to 7 days prior).',
            ];
        }
        return [
            'can_cancel' => true,
            'tier_label' => 'Under 48 Hours / Within 12 Hours of Arrival · Non-Refundable',
            'refund_percentage' => 0,
            'refund_amount' => 0,
            'hours_before_checkin' => max(0, round($hoursBefore, 1)),
            'reason' => 'Non-refundable window (<48 hours before check-in). Room inventory is released immediately.',
        ];
    }

    public static function calculate(
        array $estate,
        string $checkIn,
        string $checkOut,
        int $roomsCount,
        int $adults,
        int $children5to12,
        int $childrenUnder5,
        string $mealPlan,
        array $overridesByDate = [],
        float $gstPercentage = 0.0,
        ?array $roomCategory = null,
        array $addOns = []
    ): array {
        if ($roomsCount < 1) {
            throw new InvalidArgumentException('At least 1 room must be selected.');
        }
        if ($adults < 1) {
            throw new InvalidArgumentException('At least 1 adult guest is required.');
        }
        if (!in_array($mealPlan, ['MAP', 'ALL_MEALS'], true)) {
            throw new InvalidArgumentException('Invalid meal plan selected.');
        }

        $maxAdults = $roomsCount * (int) $estate['max_adults_per_room'];
        $maxChildren = $roomsCount * (int) $estate['max_children_per_room'];
        if ($adults > $maxAdults) {
            throw new InvalidArgumentException("Maximum {$maxAdults} adults permitted for {$roomsCount} room(s).");
        }
        if (($children5to12 + $childrenUnder5) > $maxChildren) {
            throw new InvalidArgumentException("Maximum {$maxChildren} children permitted for {$roomsCount} room(s).");
        }
        if ($childrenUnder5 > $roomsCount) {
            throw new InvalidArgumentException("Complimentary children below 5 years are limited to max 1 per room ({$roomsCount} max).");
        }

        $nightDates = self::enumerateNights($checkIn, $checkOut);
        $nights = count($nightDates);

        $defaultMapRate = $roomCategory ? (int) $roomCategory['map_rate'] : (int) $estate['map_base_rate'];
        $defaultAllMealsRate = $roomCategory ? (int) $roomCategory['all_meals_rate'] : (int) $estate['all_meals_base_rate'];

        $nightlyDetails = [];
        $baseRoomTotal = 0;
        foreach ($nightDates as $date) {
            $ov = $overridesByDate[$date] ?? null;
            if ($mealPlan === 'MAP') {
                $ratePerRoom = ($ov && $ov['map_rate_override'] !== null)
                    ? (int) $ov['map_rate_override']
                    : $defaultMapRate;
            } else {
                $ratePerRoom = ($ov && $ov['all_meals_rate_override'] !== null)
                    ? (int) $ov['all_meals_rate_override']
                    : $defaultAllMealsRate;
            }
            $subtotal = $ratePerRoom * $roomsCount;
            $baseRoomTotal += $subtotal;
            $nightlyDetails[] = [
                'date' => $date,
                'rate_per_room' => $ratePerRoom,
                'subtotal' => $subtotal,
            ];
        }

        $includedAdults = $roomsCount * 2;
        $extraAdults = max(0, $adults - $includedAdults);

        $extraAdultRate = $mealPlan === 'MAP'
            ? (int) $estate['extra_adult_map_rate']
            : (int) $estate['extra_adult_all_meals_rate'];
        $extraAdultTotal = $extraAdults * $extraAdultRate * $nights;

        $childRate = $mealPlan === 'MAP'
            ? (int) $estate['child_5_12_map_rate']
            : (int) $estate['child_5_12_all_meals_rate'];
        $childTotal = max(0, $children5to12) * $childRate * $nights;

        $addOnCalc = self::calculateAddOns($addOns);
        $addOnsTotal = $addOnCalc['total'];

        $subtotal = $baseRoomTotal + $extraAdultTotal + $childTotal + $addOnsTotal;
        $gstAmount = $gstPercentage > 0 ? (int) round(($subtotal * $gstPercentage) / 100) : 0;
        $totalAmount = $subtotal + $gstAmount;

        return [
            'nights' => $nights,
            'night_dates' => $nightDates,
            'nightly_details' => $nightlyDetails,
            'rooms_count' => $roomsCount,
            'included_adults' => $includedAdults,
            'extra_adults' => $extraAdults,
            'children_5_12' => $children5to12,
            'children_under_5' => $childrenUnder5,
            'meal_plan' => $mealPlan,
            'base_room_total' => $baseRoomTotal,
            'extra_adult_total' => $extraAdultTotal,
            'child_total' => $childTotal,
            'addons_lines' => $addOnCalc['lines'],
            'addons_total' => $addOnsTotal,
            'subtotal' => $subtotal,
            'gst_amount' => $gstAmount,
            'total_amount' => $totalAmount,
        ];
    }
}

