<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\CacheService;
use App\Core\Csrf;
use App\Core\Database;
use App\Core\RateLimiter;
use App\Core\Response;
use App\Services\TariffService;
use PDO;
use Throwable;

final class GuestAuthController
{
    public function __construct(
        private CacheService $cache,
        private RateLimiter $limiter,
        private array $config
    ) {}

    public static function currentGuest(): ?array
    {
        return isset($_SESSION['guest_user']) && is_array($_SESSION['guest_user'])
            ? $_SESSION['guest_user']
            : null;
    }

    public function accountPage(): never
    {
        $guest = self::currentGuest();
        $bookings = [];
        if ($guest) {
            $bookings = $this->fetchGuestBookings($guest);
        }

        Response::view($this->config['paths']['views'] . '/guest/account.php', [
            'config' => $this->config,
            'guest' => $guest,
            'bookings' => $bookings,
            'csrfToken' => Csrf::token(),
        ]);
    }

    public function signup(): never
    {
        $ip = RateLimiter::clientIp();
        if (!$this->limiter->check('guest_auth', $ip, 20, 300)) {
            Response::json(['error' => 'Too many authentication attempts. Please wait a few minutes.'], 429);
        }

        $body = json_decode((string) file_get_contents('php://input'), true) ?: $_POST;
        if (!Csrf::verify($body['_csrf'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? null))) {
            Response::json(['error' => 'Security token expired. Please refresh.'], 403);
        }

        $name = trim((string) ($body['full_name'] ?? ''));
        $email = strtolower(trim((string) ($body['email'] ?? '')));
        $phone = trim((string) ($body['phone'] ?? ''));
        $city = trim((string) ($body['city'] ?? ''));
        $password = (string) ($body['password'] ?? '');

        if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($phone) < 8) {
            Response::json(['error' => 'Please enter valid full name, email address, and phone number.'], 422);
        }
        if (strlen($password) < 6) {
            Response::json(['error' => 'Password must be at least 6 characters long.'], 422);
        }

        $pdo = Database::connection();
        $exists = $pdo->prepare('SELECT id FROM guest_users WHERE LOWER(email) = :email LIMIT 1');
        $exists->execute(['email' => $email]);
        if ($exists->fetch()) {
            Response::json(['error' => 'An account with this email already exists. Please sign in instead.'], 409);
        }

        $hash = password_hash($password, PASSWORD_BCRYPT, ['cost' => 12]);
        $ins = $pdo->prepare('INSERT INTO guest_users (full_name, email, phone, city, password_hash) VALUES (:name, :email, :phone, :city, :hash)');
        $ins->execute([
            'name' => $name,
            'email' => $email,
            'phone' => $phone,
            'city' => $city,
            'hash' => $hash,
        ]);

        $guest = [
            'id' => (int) $pdo->lastInsertId(),
            'full_name' => $name,
            'email' => $email,
            'phone' => $phone,
            'city' => $city,
        ];
        session_regenerate_id(true);
        $_SESSION['guest_user'] = $guest;

        Response::json(['guest' => $guest], 201);
    }

    public function login(): never
    {
        $ip = RateLimiter::clientIp();
        if (!$this->limiter->check('guest_auth', $ip, 20, 300)) {
            Response::json(['error' => 'Too many login attempts. Please wait a few minutes.'], 429);
        }

        $body = json_decode((string) file_get_contents('php://input'), true) ?: $_POST;
        if (!Csrf::verify($body['_csrf'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? null))) {
            Response::json(['error' => 'Security token expired. Please refresh.'], 403);
        }

        $email = strtolower(trim((string) ($body['email'] ?? '')));
        $password = (string) ($body['password'] ?? '');

        $pdo = Database::connection();
        $stmt = $pdo->prepare('SELECT * FROM guest_users WHERE LOWER(email) = :email AND is_active = 1 LIMIT 1');
        $stmt->execute(['email' => $email]);
        $row = $stmt->fetch();

        if (!$row || !password_verify($password, (string) $row['password_hash'])) {
            Response::json(['error' => 'Invalid email address or password.'], 401);
        }

        $guest = [
            'id' => (int) $row['id'],
            'full_name' => $row['full_name'],
            'email' => $row['email'],
            'phone' => $row['phone'],
            'city' => $row['city'],
        ];
        session_regenerate_id(true);
        $_SESSION['guest_user'] = $guest;

        Response::json(['guest' => $guest]);
    }

    public function logout(): never
    {
        unset($_SESSION['guest_user']);
        if (str_contains((string) ($_SERVER['HTTP_ACCEPT'] ?? ''), 'application/json')) {
            Response::json(['signed_out' => true]);
        }
        Response::redirect($this->config['base_path'] . '/account');
    }

    public function apiBookings(): never
    {
        $guest = self::currentGuest();
        if (!$guest) {
            Response::json(['error' => 'Please sign in to view your reservations.'], 401);
        }
        Response::json([
            'guest' => $guest,
            'bookings' => $this->fetchGuestBookings($guest),
        ]);
    }

    public function cancelBooking(): never
    {
        $guest = self::currentGuest();
        if (!$guest) {
            Response::json(['error' => 'Please sign in to your guest account to cancel bookings online.'], 401);
        }

        $body = json_decode((string) file_get_contents('php://input'), true) ?: $_POST;
        if (!Csrf::verify($body['_csrf'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? null))) {
            Response::json(['error' => 'Security token expired. Please refresh.'], 403);
        }

        $ref = strtoupper(trim((string) ($body['booking_ref'] ?? '')));
        $reason = trim((string) ($body['reason'] ?? 'Cancelled online by guest'));
        if ($ref === '') {
            Response::json(['error' => 'Booking reference is required.'], 422);
        }

        try {
            $result = Database::transaction(function (PDO $pdo) use ($ref, $reason, $guest) {
                $stmt = $pdo->prepare(
                    'SELECT b.*, e.name AS estate_name
                     FROM bookings b
                     INNER JOIN estates e ON e.id = b.estate_id
                     WHERE b.booking_ref = :ref FOR UPDATE'
                );
                $stmt->execute(['ref' => $ref]);
                $booking = $stmt->fetch();
                if (!$booking) {
                    throw new \RuntimeException('Booking not found.');
                }

                $ownsById = $booking['guest_user_id'] !== null && (int) $booking['guest_user_id'] === (int) $guest['id'];
                $ownsByEmail = strtolower((string) $booking['guest_email']) === strtolower((string) $guest['email']);
                if (!$ownsById && !$ownsByEmail) {
                    throw new \RuntimeException('You are not authorised to cancel this reservation.');
                }

                $policy = TariffService::evaluateCancellationPolicy(
                    (string) $booking['check_in'],
                    (string) $booking['status'],
                    (int) $booking['total_amount']
                );
                if (!$policy['can_cancel']) {
                    throw new \RuntimeException($policy['reason']);
                }

                $pdo->prepare(
                    "UPDATE bookings
                     SET status = 'CANCELLED',
                         hold_expires_at = NULL,
                         cancelled_at = NOW(),
                         cancelled_by = :cby,
                         cancellation_reason = :creason,
                         refund_percentage = :rpct,
                         refund_amount = :ramt
                     WHERE id = :id"
                )->execute([
                    'cby' => 'GUEST_ACCOUNT:' . $guest['email'],
                    'creason' => $reason ?: 'Cancelled online by guest',
                    'rpct' => $policy['refund_percentage'],
                    'ramt' => $policy['refund_amount'],
                    'id' => $booking['id'],
                ]);

                $pdo->prepare(
                    "INSERT INTO admin_notifications (type, title, message, booking_ref, estate_name, guest_name, refund_amount)
                     VALUES ('GUEST_CANCELLATION', :title, :msg, :ref, :ename, :gname, :ramt)"
                )->execute([
                    'title' => "Guest Cancelled Booking {$ref}",
                    'msg' => "{$booking['guest_name']} cancelled {$booking['estate_name']} ({$booking['check_in']} → {$booking['check_out']}). Policy: {$policy['tier_label']} · Refund ₹" . number_format($policy['refund_amount']) . ". Reason: " . ($reason ?: 'No reason provided'),
                    'ref' => $ref,
                    'ename' => $booking['estate_name'],
                    'gname' => $booking['guest_name'],
                    'ramt' => $policy['refund_amount'],
                ]);

                $pdo->prepare('INSERT INTO audit_logs (actor, action, target_ref, details, ip_address) VALUES (:actor, :act, :ref, :det, :ip)')
                    ->execute([
                        'actor' => 'GUEST_ACCOUNT:' . $guest['email'],
                        'act' => 'GUEST_BOOKING_CANCELLED',
                        'ref' => $ref,
                        'det' => "Cancelled online ({$policy['refund_percentage']}% refund = INR {$policy['refund_amount']}). Reason: {$reason}",
                        'ip' => $_SERVER['REMOTE_ADDR'] ?? null,
                    ]);

                return [
                    'booking_ref' => $ref,
                    'status' => 'CANCELLED',
                    'policy' => $policy,
                ];
            });

            $this->cache->invalidatePrefix('avail_');
            Response::json($result);
        } catch (Throwable $e) {
            Response::json(['error' => $e->getMessage()], 422);
        }
    }

    private function fetchGuestBookings(array $guest): array
    {
        $pdo = Database::connection();
        $stmt = $pdo->prepare(
            'SELECT b.*, e.name AS estate_name, e.location AS estate_location
             FROM bookings b
             INNER JOIN estates e ON e.id = b.estate_id
             WHERE b.guest_user_id = :uid OR LOWER(b.guest_email) = LOWER(:email)
             ORDER BY b.created_at DESC'
        );
        $stmt->execute(['uid' => $guest['id'], 'email' => $guest['email']]);
        $rows = $stmt->fetchAll();

        foreach ($rows as &$r) {
            $r['addons'] = json_decode((string) ($r['addons_json'] ?? '[]'), true) ?: [];
            $r['experiences'] = json_decode((string) ($r['experiences_json'] ?? '[]'), true) ?: [];
            $r['cancellation_preview'] = TariffService::evaluateCancellationPolicy(
                (string) $r['check_in'],
                (string) $r['status'],
                (int) $r['total_amount']
            );
        }
        unset($r);
        return $rows;
    }
}
