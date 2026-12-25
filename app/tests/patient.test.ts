import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, expect, test } from "vitest";
import { addAppointment, listDay, moveAppointment } from "../src/lib/appointments";
import { setUp } from "../src/lib/db";
import { freeSlots } from "../src/lib/hours";
import { bookOnline, cancelByPatient, openDays, patientView } from "../src/lib/patient";
import { clinicTime } from "../src/lib/time";

const day = "2026-01-05"; // Monday
const t = (time: string, d = day) => new Date(`${d}T${time}:00+05:30`);
const now = t("10:00");
const input = (more = {}) => ({ name: "Test A", phone: "0700000000", treatment: "filling", day, time: "17:00", ...more });
const times = (slots: Date[]) => slots.map(clinicTime);

let db: PGlite;
beforeAll(async () => { db = new PGlite(); await setUp(db); }, 60_000);
beforeEach(async () => { await db.exec("truncate appointments restart identity"); });

async function book(more = {}) {
  const r = await bookOnline(db, input(more), now);
  if (!r.ok) throw new Error(r.error);
  return r.token;
}

test("free times fit the opening hours and skip taken ones", () => {
  const busy = [{ startsAt: t("16:30"), endsAt: t("19:00") }];
  expect(times(freeSlots(day, 30, busy, now))).toEqual(["16:00", "19:00", "19:15", "19:30"]);
  expect(freeSlots(day, 60, busy, now)).toEqual([t("19:00")]);
});

test("no free times on closed days, past days, too soon or too far ahead", () => {
  expect(freeSlots("2026-01-11", 15, [], now)).toEqual([]); // Sunday
  expect(freeSlots("2026-01-03", 15, [], now)).toEqual([]);
  expect(freeSlots("2026-01-19", 15, [], now)).toEqual([]);
  expect(times(freeSlots(day, 30, [], t("18:40")))).toEqual(["19:15", "19:30"]);
});

test("a patient books and the clinic sees it", async () => {
  const token = await book();
  expect(token).toMatch(/^[0-9a-f]{32}$/);
  expect(await listDay(db, day)).toMatchObject([{ name: "Test A", kind: "online", status: "booked", token }]);
});

test("a taken time, or one outside opening hours, is refused", async () => {
  await book();
  for (const time of ["17:00", "17:15", "09:00", "17:07", "19:45"]) {
    expect(await bookOnline(db, input({ time }), now)).toEqual({ ok: false, error: "errSlotTaken" });
  }
  expect(await bookOnline(db, input({ time: "18:00", phone: "" }), now)).toEqual({ ok: false, error: "errPhone" });
});

test("two patients choosing the same time together: only one gets it", async () => {
  const results = await Promise.all([
    bookOnline(db, input(), now), bookOnline(db, input({ name: "Test B", phone: "0700000001" }), now),
  ]);
  expect(results.filter((r) => r.ok)).toHaveLength(1);
});

test("one phone number can hold four upcoming bookings", async () => {
  for (const time of ["16:00", "16:30", "17:00", "17:30"]) await book({ time });
  expect(await bookOnline(db, input({ time: "18:00" }), now)).toEqual({ ok: false, error: "errTooMany" });
});

test("the patient's page follows the queue", async () => {
  await addAppointment(db, { kind: "phone", name: "First", phone: "0700000009", treatment: "root_canal", day, time: "16:00" }, now);
  const token = await book();
  await moveAppointment(db, 1, "booked", "arrive", t("16:00"));
  await moveAppointment(db, 1, "arrived", "start", t("16:40"));
  const view = await patientView(db, token, t("16:45"));
  expect(view?.queue).toEqual({ expected: t("17:40"), ahead: 1 });
  await moveAppointment(db, 1, "in_chair", "done", t("17:20"));
  expect((await patientView(db, token, t("17:20")))?.queue).toEqual({ expected: t("17:20"), ahead: 0 });
});

test("before the day there is a booking but no estimate", async () => {
  const token = await book({ day: "2026-01-06" });
  expect(await patientView(db, token, now)).toMatchObject({ day: "2026-01-06", isToday: false, queue: null });
});

test("a wrong link shows nothing", async () => {
  await book();
  expect(await patientView(db, "0".repeat(32), now)).toBeNull();
  expect(await patientView(db, "1", now)).toBeNull();
});

test("cancelling frees the time, but not after the patient has arrived", async () => {
  const token = await book();
  expect(await cancelByPatient(db, token, now)).toEqual({ ok: true });
  expect(times((await openDays(db, 30, now))[0].slots)).toContain("17:00");
  const second = await book();
  await moveAppointment(db, 2, "booked", "arrive", now);
  expect(await cancelByPatient(db, second, now)).toEqual({ ok: false, error: "errChanged" });
});
