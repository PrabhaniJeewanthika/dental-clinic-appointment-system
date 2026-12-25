// Sri Lanka is UTC+05:30 all year.
const OFFSET = 330 * 60_000;
export const MINUTE = 60_000;

export const addMinutes = (d: Date, n: number) => new Date(d.getTime() + n * MINUTE);

export const clinicDay = (d: Date) => new Date(d.getTime() + OFFSET).toISOString().slice(0, 10);

export const isDay = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;

export function fromClinicTime(day: string, time: string): Date | null {
  if (!isDay(day) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  return new Date(`${day}T${time}:00+05:30`);
}

export const shiftDay = (day: string, n: number) =>
  new Date(Date.parse(day) + n * 86_400_000).toISOString().slice(0, 10);

/** 24-hour clinic time for links and forms, such as 17:30. */
export const clinicTime = (d: Date) => new Date(d.getTime() + OFFSET).toISOString().slice(11, 16);

export const showDay = (day: string, lang: string) =>
  new Date(`${day}T12:00:00+05:30`).toLocaleDateString(`${lang}-LK`, {
    weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Colombo",
  });

export const showWeekday = (day: string, lang: string) =>
  new Date(`${day}T12:00:00+05:30`).toLocaleDateString(`${lang}-LK`, { weekday: "long", timeZone: "Asia/Colombo" });

export const showTime = (d: Date) =>
  d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Colombo" })
    .replace(/\s/g, "\u00a0"); // keeps "5:30 PM" on one line
