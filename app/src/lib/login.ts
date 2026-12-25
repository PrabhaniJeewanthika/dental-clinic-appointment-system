import type { PGlite } from "@electric-sql/pglite";
import { checkPassword, isHash } from "./password";
import { addMinutes } from "./time";

export const MAX_TRIES = 10;
export const TRY_MINUTES = 5;

export type LoginResult = "ok" | "errPassword" | "errTries" | "errNoPassword";

/** Each try is recorded before the password is checked, so parallel guesses count too. */
export async function tryLogin(
  db: PGlite, password: string, stored: string | undefined, now: Date,
): Promise<LoginResult> {
  if (!isHash(stored)) return "errNoPassword";
  await db.query("delete from login_tries where at <= $1", [addMinutes(now, -TRY_MINUTES).toISOString()]);
  const { rows } = await db.query<{ n: number }>("select count(*)::int as n from login_tries");
  if (rows[0].n >= MAX_TRIES) return "errTries";
  await db.query("insert into login_tries (at) values ($1)", [now.toISOString()]);
  if (!checkPassword(password, stored)) return "errPassword";
  await db.query("delete from login_tries");
  return "ok";
}
