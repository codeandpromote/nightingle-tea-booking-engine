<?php
declare(strict_types=1);
$base = htmlspecialchars((string) ($config['base_path'] ?? ''), ENT_QUOTES, 'UTF-8');
$pageTitle = 'Guest Account & Reservations · Nightingale Tea Tourism';
ob_start();
?>
<section style="padding:40px 0">
  <div class="container" style="max-width:960px">
    <?php if (!$guest): ?>
      <div class="grid-2" style="align-items:start;gap:28px">
        <div class="card">
          <h1 style="font-size:1.75rem;margin:0 0 6px">Guest Sign In</h1>
          <p style="font-size:0.875rem;color:var(--text-muted);margin:0 0 18px">Sign in to view your tea estate stays, download receipts, or cancel eligible bookings online.</p>
          <form id="ntt-guest-login-form">
            <div style="margin-bottom:12px"><label class="label">Email Address</label><input class="input" type="email" name="email" required placeholder="guest@example.com" /></div>
            <div style="margin-bottom:16px"><label class="label">Password</label><input class="input" type="password" name="password" required minlength="6" /></div>
            <div id="ntt-login-err" style="color:var(--danger);font-size:0.85rem;margin-bottom:10px"></div>
            <button type="submit" class="btn btn-primary" style="width:100%">Sign In to Guest Account</button>
          </form>
        </div>

        <div class="card">
          <h2 style="font-size:1.75rem;margin:0 0 6px">Create Guest Account</h2>
          <p style="font-size:0.875rem;color:var(--text-muted);margin:0 0 18px">Create a free account for self-service cancellations, instant receipt history, and faster checkouts.</p>
          <form id="ntt-guest-signup-form">
            <div style="margin-bottom:10px"><label class="label">Full Name</label><input class="input" name="full_name" required placeholder="Your full name" /></div>
            <div style="margin-bottom:10px"><label class="label">Email Address</label><input class="input" type="email" name="email" required placeholder="guest@example.com" /></div>
            <div class="grid-2" style="gap:10px;margin-bottom:10px">
              <div><label class="label">Phone / WhatsApp</label><input class="input" name="phone" required placeholder="+91 98..." /></div>
              <div><label class="label">City</label><input class="input" name="city" placeholder="Kolkata" /></div>
            </div>
            <div style="margin-bottom:16px"><label class="label">Password (min 6 chars)</label><input class="input" type="password" name="password" required minlength="6" /></div>
            <div id="ntt-signup-err" style="color:var(--danger);font-size:0.85rem;margin-bottom:10px"></div>
            <button type="submit" class="btn btn-outline" style="width:100%">Create Account &amp; Sign In</button>
          </form>
        </div>
      </div>
    <?php else: ?>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;margin-bottom:24px">
        <div>
          <div style="font-size:0.82rem;color:var(--text-muted)">Signed in as <?= htmlspecialchars($guest['email'], ENT_QUOTES, 'UTF-8') ?></div>
          <h1 style="font-size:2rem;margin:4px 0 0">Welcome, <?= htmlspecialchars($guest['full_name'], ENT_QUOTES, 'UTF-8') ?></h1>
        </div>
        <div style="display:flex;gap:10px">
          <a href="<?= $base ?>/#reserve" class="btn btn-primary">Book New Stay</a>
          <form method="POST" action="<?= $base ?>/api/guest/logout" style="margin:0">
            <button type="submit" class="btn btn-outline">Sign Out</button>
          </form>
        </div>
      </div>

      <div class="card" style="margin-bottom:24px">
        <h2 style="font-size:1.45rem;margin:0 0 14px">My Reservations (<?= count($bookings) ?>)</h2>
        <?php if (empty($bookings)): ?>
          <p style="color:var(--text-muted)">No reservations found under your account yet.</p>
        <?php else: ?>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ref ID</th><th>Estate &amp; Stay</th><th>Total</th><th>Status</th><th>Cancellation Window</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <?php foreach ($bookings as $b):
                  $preview = $b['cancellation_preview'];
                ?>
                  <tr>
                    <td class="tabular"><strong><?= htmlspecialchars($b['booking_ref']) ?></strong></td>
                    <td>
                      <strong><?= htmlspecialchars($b['estate_name']) ?></strong>
                      <?php if (!empty($b['room_summary'])): ?><br><span style="font-size:12px;color:var(--accent)"><?= htmlspecialchars($b['room_summary']) ?></span><?php endif; ?>
                      <br><span class="tabular" style="font-size:12px;color:var(--text-muted)"><?= htmlspecialchars($b['check_in']) ?> → <?= htmlspecialchars($b['check_out']) ?> (<?= (int) $b['nights'] ?> nights)</span>
                    </td>
                    <td class="tabular"><strong>₹<?= number_format((int) $b['total_amount']) ?></strong></td>
                    <td>
                      <strong><?= htmlspecialchars($b['status']) ?></strong>
                      <?php if ($b['status'] === 'CANCELLED' && $b['refund_amount'] !== null): ?>
                        <br><span class="tabular" style="font-size:12px;color:var(--accent)">Refund: <?= (int) $b['refund_percentage'] ?>% (₹<?= number_format((int) $b['refund_amount']) ?>)</span>
                      <?php endif; ?>
                    </td>
                    <td style="font-size:12px;color:var(--text-muted)">
                      <?= htmlspecialchars($preview['tier_label']) ?>
                      <?php if ($preview['can_cancel']): ?>
                        <br><strong class="tabular" style="color:var(--text)">Est. Refund: ₹<?= number_format((int) $preview['refund_amount']) ?></strong>
                      <?php endif; ?>
                    </td>
                    <td style="white-space:nowrap">
                      <a href="<?= $base ?>/receipt/<?= urlencode($b['booking_ref']) ?>" class="btn btn-outline" style="padding:6px 10px;font-size:12px">Receipt</a>
                      <?php if ($preview['can_cancel']): ?>
                        <button type="button" class="btn btn-outline" style="padding:6px 10px;font-size:12px;color:var(--danger)" onclick="nttCancelBooking('<?= htmlspecialchars($b['booking_ref']) ?>', '<?= htmlspecialchars($preview['tier_label'], ENT_QUOTES, 'UTF-8') ?>', <?= (int) $preview['refund_amount'] ?>)">Cancel</button>
                      <?php endif; ?>
                    </td>
                  </tr>
                <?php endforeach; ?>
              </tbody>
            </table>
          </div>
        <?php endif; ?>
      </div>
    <?php endif; ?>

    <div class="card" style="margin-top:24px">
      <h2 style="font-size:1.35rem;margin:0 0 10px">Official Nightingale Cancellation Policy</h2>
      <ul style="margin:0;padding-left:20px;font-size:0.9rem;color:var(--text-muted);line-height:1.7">
        <li><strong style="color:var(--text)">7+ Days Before Check-in:</strong> 100% Refundable.</li>
        <li><strong style="color:var(--text)">48 Hours to 7 Days Before Check-in:</strong> 50% Refundable.</li>
        <li><strong style="color:var(--text)">Under 48 Hours / Within 12 Hours of Arrival:</strong> Non-Refundable (0%).</li>
        <li>Unpaid reservation holds release immediately at zero charge and restore room inventory automatically.</li>
      </ul>
    </div>
  </div>
</section>

<script>
  const csrf = <?= json_encode($csrfToken) ?>;
  const base = <?= json_encode($config['base_path'] ?? '') ?>;

  const loginForm = document.getElementById('ntt-guest-login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(loginForm).entries());
      body._csrf = csrf;
      const res = await fetch(`${base}/api/guest/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok) location.reload();
      else document.getElementById('ntt-login-err').textContent = data.error || 'Sign in failed';
    });
  }

  const signupForm = document.getElementById('ntt-guest-signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(signupForm).entries());
      body._csrf = csrf;
      const res = await fetch(`${base}/api/guest/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (res.ok) location.reload();
      else document.getElementById('ntt-signup-err').textContent = data.error || 'Registration failed';
    });
  }

  async function nttCancelBooking(ref, tierLabel, refundAmt) {
    const reason = prompt(`Cancel booking ${ref}?\nPolicy: ${tierLabel}\nEligible Refund: ₹${Number(refundAmt).toLocaleString('en-IN')}\n\nOptional cancellation reason:`, 'Change in travel plans');
    if (reason === null) return;
    const res = await fetch(`${base}/api/guest/bookings/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
      body: JSON.stringify({ _csrf: csrf, booking_ref: ref, reason })
    });
    const data = await res.json();
    if (res.ok) location.reload();
    else alert(data.error || 'Could not cancel reservation.');
  }
</script>
<?php
$content = ob_get_clean();
require dirname(__DIR__) . '/layouts/main.php';
