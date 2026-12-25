import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, expect, test } from "vitest";
import { setUp } from "../src/lib/db";
import { MAX_TRIES, tryLogin } from "../src/lib/login";
import { checkPassword, createSession, hashPassword, isSessionValid } from "../src/lib/password";
import { addMinutes } from "../src/lib/time";

const now = new Date("2026-01-05T10:00:00+05:30");
const stored = hashPassword("invented for tests");

let db: PGlite;
beforeAll(async () => { db = new PGlite(); await setUp(db); }, 60_000);
beforeEach(async () => { await db.exec("truncate login_tries"); });

test("only the right password matches, and the hash does not contain it", () => {
  expect(checkPassword("invented for tests", stored)).toBe(true);
  expect(checkPassword("invented for test", stored)).toBe(false);
  expect(checkPassword("", stored)).toBe(false);
  expect(stored).not.toContain("invented");
  expect(hashPassword("invented for tests")).not.toBe(stored);
});

test("a session ends after 12 hours", () => {
  const session = createSession(stored, now);
  expect(isSessionValid(session, stored, addMinutes(now, 719))).toBe(true);
  expect(isSessionValid(session, stored, addMinutes(now, 720))).toBe(false);
});

test("forged, altered and old-password sessions are refused", () => {
  const session = createSession(stored, now);
  const [expires, signature] = session.split(".");
  expect(isSessionValid(`${Number(expires) + 1}.${signature}`, stored, now)).toBe(false);
  expect(isSessionValid(session, hashPassword("a new password"), now)).toBe(false);
  for (const bad of [undefined, "", "1", `${expires}.`, `${expires}.${"A".repeat(43)}`]) {
    expect(isSessionValid(bad, stored, now)).toBe(false);
  }
});

test("without a password set, nobody gets in", async () => {
  for (const missing of [undefined, "", "plain text"]) {
    expect(await tryLogin(db, "", missing, now)).toBe("errNoPassword");
    expect(isSessionValid(createSession("", now), missing, now)).toBe(false);
  }
});

test("too many wrong tries pause logins, even with the right password", async () => {
  for (let i = 0; i < MAX_TRIES; i++) expect(await tryLogin(db, "wrong", stored, now)).toBe("errPassword");
  expect(await tryLogin(db, "invented for tests", stored, now)).toBe("errTries");
  expect(await tryLogin(db, "invented for tests", stored, addMinutes(now, 5))).toBe("ok");
});

test("a correct login clears earlier mistakes", async () => {
  for (let i = 0; i < MAX_TRIES - 1; i++) await tryLogin(db, "wrong", stored, now);
  expect(await tryLogin(db, "invented for tests", stored, now)).toBe("ok");
  expect(await tryLogin(db, "wrong", stored, now)).toBe("errPassword");
});

test("clinic actions and pages check the login before anything else", () => {
  const actions = readFileSync("src/app/actions.ts", "utf8");
  for (const name of ["add", "move"]) {
    expect(actions).toMatch(new RegExp(`export async function ${name}\\([^{]*\\{\\s*await requireClinic\\(\\);`));
  }
  for (const f of readdirSync("src/app/clinic", { recursive: true, encoding: "utf8" })) {
    if (f.endsWith("page.tsx") && !f.startsWith("login")) {
      expect(readFileSync(`src/app/clinic/${f}`, "utf8"), f).toContain("await requireClinic();");
    }
  }
});
