import type { PGlite } from "@electric-sql/pglite";
import {
  cleanPhone, insertAppointment, listDay, listTreatments, type Appointment, type ErrorKey, type Result,
} from "./appointments";
import { DAYS_AHEAD, freeSlots, type Busy } from "./hours";
import { estimateQueue, waitingOrder } from "./queue";
import { clinicDay, fromClinicTime, shiftDay } from "./time";

export const MAX_UPCOMING = 4;

/** Days with free times for a treatment, soonest first. */
export async function openDays(db: PGlite, minutes: number, now: Date) {
  const today = clinicDay(now);
  const { rows } = await db.query<Busy>(
    `select starts_at as "startsAt", ends_at as "endsAt" from appointments
      where kind <> 'emergency' and status not in ('no_show', 'cancelled')
        and day between $1::date - 1 and $1::date + $2::int`,
    [today, DAYS_AHEAD],
  );
  return Array.from({ length: DAYS_AHEAD }, (_, i) => shiftDay(today, i))
    .map((day) => ({ day, slots: freeSlots(day, minutes, rows, now) }))
    .filter((d) => d.slots.length > 0);
}

export type OnlineBooking = { name: string; phone: string; treatment: string; day: string; time: string };

export async function bookOnline(
  db: PGlite, input: OnlineBooking, now: Date,
): Promise<{ ok: true; token: string } | { ok: false; error: ErrorKey }> {
  const fail = (error: ErrorKey) => ({ ok: false as const, error });
  const name = input.name.trim();
  if (!name || name.length > 80) return fail("errName");
  const phone = cleanPhone(input.phone);
  if (!phone) return fail("errPhone");
  const treatment = (await listTreatments(db)).find((t) => t.id === input.treatment);
  if (!treatment) return fail("errTreatment");
  const start = fromClinicTime(input.day, input.time);
  if (!start) return fail("errTime");

  const free = (await openDays(db, treatment.minutes, now)).find((d) => d.day === input.day);
  if (!free?.slots.some((s) => s.getTime() === start.getTime())) return fail("errSlotTaken");

  const { rows } = await db.query<{ n: number }>(
    `select count(*)::int as n from appointments
      where phone = $1 and kind = 'online' and status = 'booked' and starts_at > $2`,
    [phone, now.toISOString()],
  );
  if (rows[0].n >= MAX_UPCOMING) return fail("errTooMany");

  return insertAppointment(db, { name, phone, treatment, kind: "online", start, arrivedAt: null });
}

const isToken = (t: string) => /^[0-9a-f]{32}$/.test(t);

export type PatientView = {
  appointment: Appointment;
  day: string;
  isToday: boolean;
  /** Only while waiting today. `ahead` includes the patient in the chair. */
  queue: { expected: Date; ahead: number } | null;
};

export async function patientView(db: PGlite, token: string, now: Date): Promise<PatientView | null> {
  if (!isToken(token)) return null;
  const { rows } = await db.query<{ day: string }>(
    "select to_char(day, 'YYYY-MM-DD') as day from appointments where token = $1", [token],
  );
  if (!rows.length) return null;
  const { day } = rows[0];
  const items = await listDay(db, day);
  const appointment = items.find((i) => i.token === token);
  if (!appointment) return null;

  const isToday = day === clinicDay(now);
  const position = waitingOrder(items).findIndex((i) => i.id === appointment.id);
  const queue = isToday && position >= 0
    ? {
        expected: estimateQueue(items, now).expected.get(appointment.id)!,
        ahead: position + (items.some((i) => i.status === "in_chair") ? 1 : 0),
      }
    : null;
  return { appointment, day, isToday, queue };
}

/** Patients can cancel until the clinic marks them as arrived. */
export async function cancelByPatient(db: PGlite, token: string, now: Date): Promise<Result> {
  if (!isToken(token)) return { ok: false, error: "errChanged" };
  const { rows } = await db.query(
    `update appointments set status = 'cancelled'
      where token = $1 and status = 'booked' and day >= $2::date returning id`,
    [token, clinicDay(now)],
  );
  return rows.length ? { ok: true } : { ok: false, error: "errChanged" };
}
