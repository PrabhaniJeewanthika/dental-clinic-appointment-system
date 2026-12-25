"use client";

import { useActionState } from "react";
import type { Action } from "@/lib/appointments";
import type { Status } from "@/lib/queue";
import type { Messages } from "@/messages";
import { move } from "./actions";

const MAIN: Partial<Record<Status, Action>> = { booked: "arrive", arrived: "start", in_chair: "done" };
const OTHER: Record<Status, Action[]> = {
  booked: ["no_show", "cancel"], arrived: ["undo", "cancel"], in_chair: ["undo"],
  done: ["undo"], no_show: ["undo"], cancelled: ["undo"],
};

type Props = { id: number; status: Status; t: Messages; isToday: boolean; chairBusy?: boolean; token?: string };

export function StatusButtons({ id, status, t, isToday, chairBusy, token }: Props) {
  const [result, action, pending] = useActionState(move, null);
  const main = MAIN[status];
  const showMain = main && (isToday || main === "done") && !(main === "start" && chairBusy);
  const closed = ["done", "no_show", "cancelled"].includes(status);
  const others = OTHER[status].map((a) => (
    <button key={a} name="action" value={a} disabled={pending}>{t[a]}</button>
  ));
  return (
    <form action={action} className="actions">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="seen" value={status} />
      {showMain && <button className="main" name="action" value={main} disabled={pending}>{t[main]}</button>}
      {closed ? others : (
        <details key={status} className="more">
          <summary>{t.more}</summary>
          <div>{others}{token && <a href={`/my/${token}`} target="_blank">{t.patientPage}</a>}</div>
        </details>
      )}
      {result && !result.ok && <p role="alert" className="error">{t[result.error]}</p>}
    </form>
  );
}
