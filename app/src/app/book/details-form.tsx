"use client";

import { useActionState } from "react";
import type { Messages } from "@/messages";
import { book } from "../actions";

export function DetailsForm({ t, treatment, day, time }: { t: Messages; treatment: string; day: string; time: string }) {
  const [state, action, pending] = useActionState(book, null);
  return (
    <form action={action} noValidate className="fields">
      <input type="hidden" name="treatment" value={treatment} />
      <input type="hidden" name="day" value={day} />
      <input type="hidden" name="time" value={time} />
      <p className="note">{t.bookForOthers}</p>
      <div key={state?.attempt ?? 0} className="fields">
        <label>{t.patientName}
          <input name="name" autoComplete="name" maxLength={80} defaultValue={state?.name} />
        </label>
        <label>{t.phone}
          <input name="phone" type="tel" autoComplete="tel" placeholder={t.phoneHint} defaultValue={state?.phone} />
        </label>
      </div>
      <p aria-live="polite" className="error">{state && t[state.error]}</p>
      <button className="main" disabled={pending}>{t.confirmBooking}</button>
    </form>
  );
}
