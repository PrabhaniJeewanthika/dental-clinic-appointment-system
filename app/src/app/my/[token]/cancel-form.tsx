"use client";

import { useActionState } from "react";
import type { Messages } from "@/messages";
import { cancelMine } from "../../actions";

export function CancelForm({ t, token }: { t: Messages; token: string }) {
  const [result, action, pending] = useActionState(cancelMine, null);
  return (
    <details className="cancel">
      <summary>{t.cancelAppointment}</summary>
      <form action={action}>
        <input type="hidden" name="token" value={token} />
        <p>{t.cancelAsk}</p>
        <button disabled={pending}>{t.cancelYes}</button>
        {result && !result.ok && <p role="alert" className="error">{t[result.error]}</p>}
      </form>
    </details>
  );
}
