import crypto from 'node:crypto';
import type { GuestUserPublic, GuestUserRecord } from './booking-engine';

const SCRYPT_KEYLEN = 64;
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

// Ephemeral fallback secret shared across all Next.js route bundles in this process
const globalForGuestAuth = globalThis as unknown as {
  __nttGuestSessionSecret?: string;
};

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.trim().length >= 16) {
    return configured.trim();
  }
  if (!globalForGuestAuth.__nttGuestSessionSecret) {
    globalForGuestAuth.__nttGuestSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return globalForGuestAuth.__nttGuestSessionSecret;
}

export function hashGuestPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyGuestPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN);
  const expected = Buffer.from(hashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function toPublicGuestUser(record: GuestUserRecord): GuestUserPublic {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    phone: record.phone,
    city: record.city,
    createdAt: record.createdAt,
  };
}

interface GuestTokenPayload {
  uid: string;
  email: string;
  exp: number;
}

export function issueGuestSessionToken(user: Pick<GuestUserRecord, 'id' | 'email'>): string {
  const payload: GuestTokenPayload = {
    uid: user.id,
    email: user.email.toLowerCase(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

export function verifyGuestSessionToken(token: string | null | undefined): GuestTokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const trimmed = token.trim();
  const dotIdx = trimmed.indexOf('.');
  if (dotIdx <= 0) return null;

  const encodedPayload = trimmed.slice(0, dotIdx);
  const providedSig = trimmed.slice(dotIdx + 1);
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');

  const bufA = Buffer.from(providedSig, 'utf8');
  const bufB = Buffer.from(expectedSig, 'utf8');
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as GuestTokenPayload;
    if (!parsed.uid || !parsed.email || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractBearerToken(authHeader: string | null): string | null {
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}
