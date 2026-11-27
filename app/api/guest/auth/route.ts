import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import {
  extractBearerToken,
  hashGuestPassword,
  issueGuestSessionToken,
  toPublicGuestUser,
  verifyGuestPassword,
  verifyGuestSessionToken,
} from '@/lib/guest-auth';
import { mutateDb, readDb } from '@/lib/store';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(req: NextRequest) {
  const token = extractBearerToken(req.headers.get('authorization'));
  const payload = verifyGuestSessionToken(token);
  if (!payload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = await readDb();
  const user = db.guestUsers.find((u) => u.id === payload.uid);
  if (!user) {
    return NextResponse.json({ error: 'Account not found.' }, { status: 401 });
  }
  return NextResponse.json({ user: toPublicGuestUser(user) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || '').toUpperCase();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 422 }
      );
    }

    if (action === 'SIGNUP') {
      const name = String(body.name || '').trim();
      const phone = String(body.phone || '').trim();
      const city = String(body.city || '').trim();

      if (!name || name.length < 2) {
        return NextResponse.json(
          { error: 'Full name is required (at least 2 characters).' },
          { status: 422 }
        );
      }
      if (!phone || phone.replace(/\D/g, '').length < 8) {
        return NextResponse.json(
          { error: 'Please enter a valid phone / WhatsApp number.' },
          { status: 422 }
        );
      }
      if (password.length < 6) {
        return NextResponse.json(
          { error: 'Password must be at least 6 characters long.' },
          { status: 422 }
        );
      }

      const created = await mutateDb((draft) => {
        const existing = draft.guestUsers.find(
          (u) => u.email.toLowerCase() === email
        );
        if (existing) {
          throw new Error('An account with this email already exists. Please sign in instead.');
        }

        const nowIso = new Date().toISOString();
        const userRecord = {
          id: `usr-${crypto.randomBytes(6).toString('hex')}`,
          name,
          email,
          phone,
          city,
          passwordHash: hashGuestPassword(password),
          createdAt: nowIso,
        };
        draft.guestUsers.unshift(userRecord);

        // Link any prior bookings made with the exact same email to this guest account
        for (const b of draft.bookings) {
          if (!b.userId && b.guestEmail.toLowerCase() === email) {
            b.userId = userRecord.id;
          }
        }

        draft.auditLogs.unshift({
          id: `aud-${Date.now()}`,
          actor: `GUEST:${email}`,
          action: 'GUEST_SIGNUP',
          targetRef: userRecord.id,
          details: `Registered new guest account for ${name} (${email}).`,
          createdAt: nowIso,
        });

        return userRecord;
      });

      const token = issueGuestSessionToken(created);
      return NextResponse.json(
        { token, user: toPublicGuestUser(created) },
        { status: 201 }
      );
    }

    if (action === 'LOGIN') {
      if (!password) {
        return NextResponse.json(
          { error: 'Password is required.' },
          { status: 422 }
        );
      }

      const db = await readDb();
      const user = db.guestUsers.find((u) => u.email.toLowerCase() === email);
      if (!user || !verifyGuestPassword(password, user.passwordHash)) {
        return NextResponse.json(
          { error: 'Invalid email or password.' },
          { status: 401 }
        );
      }

      const token = issueGuestSessionToken(user);
      return NextResponse.json({ token, user: toPublicGuestUser(user) });
    }

    return NextResponse.json({ error: 'Unsupported auth action.' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Authentication failed.' },
      { status: 422 }
    );
  }
}
