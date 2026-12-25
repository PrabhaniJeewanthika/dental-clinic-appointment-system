import { addMinutes, clinicDay, fromClinicTime, shiftDay } from "./time";

// Placeholder opening hours until the dentist gives real ones. Sunday is 0; missing days are closed.
const EVENING = { open: "16:00", close: "20:00" };
const HOURS: Record<number, { open: string; close: string }> = {
  1: EVENING, 2: EVENING, 3: EVENING, 4: EVENING, 5: EVENING, 6: EVENING,
};

export const DAYS_AHEAD = 14;
const STEP = 15;
const NOTICE = 30;

export type Busy = { startsAt: Date; endsAt: Date };

/** Start times patients can book on one day: inside opening hours, not taken, not too soon. */
export function freeSlots(day: string, minutes: number, busy: Busy[], now: Date): Date[] {
  const hours = HOURS[new Date(day).getUTCDay()];
  const today = clinicDay(now);
  if (!hours || day < today || day >= shiftDay(today, DAYS_AHEAD)) return [];
  const close = fromClinicTime(day, hours.close)!;
  const earliest = addMinutes(now, NOTICE);
  const slots: Date[] = [];
  for (let s = fromClinicTime(day, hours.open)!; addMinutes(s, minutes) <= close; s = addMinutes(s, STEP)) {
    const end = addMinutes(s, minutes);
    if (s >= earliest && !busy.some((b) => b.startsAt < end && b.endsAt > s)) slots.push(s);
  }
  return slots;
}

function hoursOn(day: string) {
  const hours = HOURS[new Date(day).getUTCDay()];
  return hours
    ? { day, open: fromClinicTime(day, hours.open)!, close: fromClinicTime(day, hours.close)! }
    : { day, open: null, close: null };
}

/** Monday to Sunday of the week that contains `day`. */
export function week(day: string) {
  const sinceMonday = (new Date(day).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => hoursOn(shiftDay(day, i - sinceMonday)));
}

/** Open now and until when, or closed and when it opens next. Null if no day is open. */
export function openStatus(now: Date): { open: boolean; at: Date } | null {
  for (let i = 0; i < 8; i++) {
    const { open, close } = hoursOn(shiftDay(clinicDay(now), i));
    if (!open || now >= close) continue;
    return now >= open ? { open: true, at: close } : { open: false, at: open };
  }
  return null;
}
