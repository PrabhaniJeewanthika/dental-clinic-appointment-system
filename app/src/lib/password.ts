import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const MIN_LENGTH = 10;
export const SESSION_HOURS = 12;

const derive = (password: string, salt: Buffer) =>
  scryptSync(password.normalize("NFKC"), salt, 32, { N: 16384, r: 8, p: 5 });

/** Stored form is scrypt:salt:hash. It has no "$", which .env files would expand. */
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  return `scrypt:${salt.toString("base64url")}:${derive(password, salt).toString("base64url")}`;
}

export const isHash = (s: string | undefined): s is string =>
  !!s && /^scrypt:[\w-]{22}:[\w-]{43}$/.test(s);

export function checkPassword(password: string, stored: string): boolean {
  if (!isHash(stored) || password.length > 200) return false;
  const [, salt, hash] = stored.split(":");
  return timingSafeEqual(derive(password, Buffer.from(salt, "base64url")), Buffer.from(hash, "base64url"));
}

// Sessions are signed with the stored hash, so changing the password logs everyone out.
const sign = (expires: string, stored: string) =>
  createHmac("sha256", stored).update(`clinic-session:${expires}`).digest();

export function createSession(stored: string, now: Date): string {
  const expires = String(now.getTime() + SESSION_HOURS * 3_600_000);
  return `${expires}.${sign(expires, stored).toString("base64url")}`;
}

export function isSessionValid(session: string | undefined, stored: string | undefined, now: Date): boolean {
  const match = /^(\d{13})\.([\w-]{43})$/.exec(session ?? "");
  if (!match || !isHash(stored) || Number(match[1]) <= now.getTime()) return false;
  return timingSafeEqual(Buffer.from(match[2], "base64url"), sign(match[1], stored));
}
