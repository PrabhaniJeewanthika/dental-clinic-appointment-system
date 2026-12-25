"use client";

import { useActionState } from "react";
import type { Messages } from "@/messages";
import { logIn } from "../../actions";

export function LoginForm({ t }: { t: Messages }) {
  const [error, action, pending] = useActionState(logIn, null);
  return (
    <form action={action} className="fields">
      <label>{t.password}
        <input name="password" type="password" autoComplete="current-password" required maxLength={200} />
      </label>
      <p aria-live="polite" className="error">{error && t[error]}</p>
      <button className="main" disabled={pending}>{t.logIn}</button>
    </form>
  );
}
