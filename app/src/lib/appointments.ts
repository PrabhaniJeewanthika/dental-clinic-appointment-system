import type { PGlite } from "@electric-sql/pglite";
import type { Kind, QueueItem, Status } from "./queue";
import { addMinutes, clinicDay, fromClinicTime, MINUTE } from "./time";

export type Appointment = QueueItem & {
  name: string;
  phone: string | null;
  treatment: string;
  endsAt: Date;
  token: string;
};

export type ErrorKey =
  | "errName" | "errPhone" | "errTreatment" | "errTime" | "errPast"
  | "errSlotTaken" | "errChanged" | "errChairBusy" | "errTooMany";
export type Result = { ok: true } | { ok: false; error: ErrorKey };

export type NewAppointment = {
  kind: string; name: string; phone: string; treatment: string; day: string; time: string;
};

// What staff can choose; online bookings come only from patients.
const KINDS: Kind[] = ["phone", "walk_in", "emergency"];
const fail = (error: ErrorKey): Result => ({ ok: false, error });

/** Accepts 077 123 4567, 0771234567 and +94 77 123 4567. */
export function cleanPhone(raw: string): string | null {
  const digits = raw.replace(/[\s()-]/g, "").replace(/^(\+94|0094)/, "0");
  return /^0\d{9}$/.test(digits) ? digits : null;
}

export async function listDay(db: PGlite, day: string): Promise<Appointment[]> {
  const { rows } = await db.query<Appointment>(
    `select a.id, a.token, a.kind, a.status, a.patient_name as name, a.phone, a.treatment_id as treatment,
            a.starts_at as "startsAt", a.ends_at as "endsAt", a.started_at as "startedAt",
            (extract(epoch from a.ends_at - a.starts_at) / 60)::int as minutes
       from appointments a where a.day = $1 order by a.starts_at, a.id`,
    [day],
  );
  return rows;
}

export async function listTreatments(db: PGlite) {
  const { rows } = await db.query<{ id: string; minutes: number }>(
    "select id, minutes from treatments order by position",
  );
  return rows;
}

/** First gap long enough for a walk-in, starting from now. */
async function nextFreeStart(db: PGlite, now: Date, minutes: number): Promise<Date> {
  let start = new Date(Math.ceil(now.getTime() / (5 * MINUTE)) * 5 * MINUTE);
  const { rows } = await db.query<{ s: Date; e: Date }>(
    `select starts_at as s, ends_at as e from appointments
      where kind <> 'emergency' and status not in ('no_show', 'cancelled') and ends_at > $1
      order by starts_at`,
    [start.toISOString()],
  );
  for (const { s, e } of rows) {
    if (addMinutes(start, minutes) <= s) break;
    if (e > start) start = e;
  }
  return start;
}

const pgCode = (e: unknown) => (e as { code?: string } | null)?.code;

export async function addAppointment(db: PGlite, input: NewAppointment, now: Date): Promise<Result> {
  const name = input.name.trim();
  if (!name || name.length > 80) return fail("errName");

  const kind = KINDS.find((k) => k === input.kind);
  if (!kind) return fail("errTime");

  const phone = cleanPhone(input.phone);
  if (!phone && (kind === "phone" || input.phone.trim())) return fail("errPhone");

  const treatment = (await listTreatments(db)).find((t) => t.id === input.treatment);
  if (!treatment) return fail("errTreatment");

  let start: Date;
  if (kind === "phone") {
    const chosen = fromClinicTime(input.day, input.time);
    if (!chosen) return fail("errTime");
    if (chosen.getTime() < now.getTime() - MINUTE) return fail("errPast");
    start = chosen;
  } else {
    start = kind === "emergency" ? now : await nextFreeStart(db, now, treatment.minutes);
  }

  const added = await insertAppointment(db, {
    name, phone, treatment, kind, start, arrivedAt: kind === "phone" ? null : now,
  });
  return added.ok ? { ok: true } : added;
}

type Row = {
  name: string; phone: string | null; treatment: { id: string; minutes: number };
  kind: Kind; start: Date; arrivedAt: Date | null;
};

export async function insertAppointment(
  db: PGlite, row: Row,
): Promise<{ ok: true; token: string } | { ok: false; error: ErrorKey }> {
  try {
    const { rows } = await db.query<{ token: string }>(
      `insert into appointments
         (patient_name, phone, treatment_id, kind, day, starts_at, ends_at, status, arrived_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning token`,
      [row.name, row.phone, row.treatment.id, row.kind, clinicDay(row.start), row.start.toISOString(),
       addMinutes(row.start, row.treatment.minutes).toISOString(),
       row.arrivedAt ? "arrived" : "booked", row.arrivedAt?.toISOString() ?? null],
    );
    return { ok: true, token: rows[0].token };
  } catch (e) {
    if (pgCode(e) === "23P01") return { ok: false, error: "errSlotTaken" };
    throw e;
  }
}

export type Action = "arrive" | "start" | "done" | "no_show" | "cancel" | "undo";

type Move = { to: Status; set: string; todayOnly?: boolean };
const MOVES: Record<Status, Partial<Record<Action, Move>>> = {
  booked: {
    arrive: { to: "arrived", set: "arrived_at = $4::timestamptz", todayOnly: true },
    no_show: { to: "no_show", set: "" },
    cancel: { to: "cancelled", set: "" },
  },
  arrived: {
    start: { to: "in_chair", set: "started_at = $4::timestamptz", todayOnly: true },
    cancel: { to: "cancelled", set: "" },
    undo: { to: "booked", set: "arrived_at = null" },
  },
  in_chair: {
    done: { to: "done", set: "finished_at = $4::timestamptz" },
    undo: { to: "arrived", set: "started_at = null" },
  },
  done: { undo: { to: "in_chair", set: "finished_at = null" } },
  no_show: { undo: { to: "booked", set: "" } },
  cancelled: { undo: { to: "booked", set: "arrived_at = null" } },
};

/** `seen` is the status on the user's screen; a stale screen changes nothing. */
export async function moveAppointment(
  db: PGlite, id: number, seen: string, action: string, now: Date,
): Promise<Result> {
  const move = Object.hasOwn(MOVES, seen) ? MOVES[seen as Status][action as Action] : undefined;
  if (!move || !Number.isInteger(id)) return fail("errChanged");
  try {
    const { rows } = await db.query(
      `update appointments set status = $3${move.set ? `, ${move.set}` : ""}
        where id = $1 and status = $2 and $4::timestamptz is not null
          ${move.todayOnly ? "and day = $5::date" : "and $5::date is not null"}
        returning id`,
      [id, seen, move.to, now.toISOString(), clinicDay(now)],
    );
    return rows.length ? { ok: true } : fail("errChanged");
  } catch (e) {
    if (pgCode(e) === "23505") return fail("errChairBusy");
    if (pgCode(e) === "23P01") return fail("errSlotTaken");
    throw e;
  }
}
