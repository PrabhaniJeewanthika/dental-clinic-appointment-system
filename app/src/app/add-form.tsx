"use client";

import { useActionState, useState } from "react";
import type { Messages } from "@/messages";
import { add, type AddState } from "./actions";

type Props = { t: Messages; day: string; today: string; treatments: { id: string; label: string }[] };

export function AddForm({ t, day, today, treatments }: Props) {
  const [kind, setKind] = useState("phone");
  const [state, action, pending] = useActionState(async (prev: AddState, form: FormData) => {
    const next = await add(prev, form);
    if (next?.result.ok) setKind("phone");
    return next;
  }, null);
  const failed = state && !state.result.ok ? state : null;
  const kinds = [["phone", t.phoneBooking], ["walk_in", t.walk_in], ["emergency", t.emergency]];

  return (
    <form action={action} noValidate>
      {/* React resets the form after each save, so the chosen type is sent from state. */}
      <input type="hidden" name="kind" value={kind} />
      <fieldset key={`type-${state?.attempt ?? 0}`}>
        <legend>{t.bookingType}</legend>
        {kinds.map(([id, label]) => (
          <label key={id} className="choice">
            <input type="radio" name="kindChoice" value={id} checked={kind === id} onChange={() => setKind(id)} />
            {label}
          </label>
        ))}
      </fieldset>
      {kind !== "phone" && <p className="note">{kind === "walk_in" ? t.walkInNote : t.emergencyNote}</p>}

      {/* The key puts back what was typed when a booking is refused. */}
      <div key={state?.attempt ?? 0} className="fields">
        <label>{t.patientName}
          <input name="name" autoComplete="off" maxLength={80} defaultValue={failed?.values.name} />
        </label>
        <label>{kind === "phone" ? t.phone : t.phoneOptional}
          <input name="phone" type="tel" autoComplete="off" placeholder={t.phoneHint} defaultValue={failed?.values.phone} />
        </label>
        <label>{t.treatment}
          <select name="treatment" defaultValue={failed?.values.treatment ?? treatments[0]?.id}>
            {treatments.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        {kind === "phone" && (
          <div className="fields">
            <label>{t.date}
              <input name="day" type="date" min={today} defaultValue={failed?.values.day || day} />
            </label>
            <label>{t.time}
              <input name="time" type="time" step={300} defaultValue={failed?.values.time} />
            </label>
          </div>
        )}
      </div>

      <div aria-live="polite">
        {failed && !failed.result.ok && <p className="error">{t[failed.result.error]}</p>}
        {state?.result.ok && <p className="saved">{t.saved}</p>}
      </div>
      <button className="main" disabled={pending}>{t.save}</button>
    </form>
  );
}
