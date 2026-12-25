import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSession, isSessionValid, SESSION_HOURS } from "@/lib/password";

const NAME = "clinic";

/** Set by `npm run set-password`. Without it nobody can log in. */
export const storedPassword = () => process.env.CLINIC_PASSWORD_HASH;

export async function isLoggedIn() {
  return isSessionValid((await cookies()).get(NAME)?.value, storedPassword(), new Date());
}

/** Every clinic page and every clinic action must call this first. */
export async function requireClinic() {
  if (!(await isLoggedIn())) redirect("/clinic/login");
}

export async function startSession() {
  (await cookies()).set(NAME, createSession(storedPassword()!, new Date()), {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: SESSION_HOURS * 3600,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function endSession() {
  (await cookies()).delete(NAME);
}
