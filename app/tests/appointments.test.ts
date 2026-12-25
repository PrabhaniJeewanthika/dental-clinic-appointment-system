import { PGlite } from "@electric-sql/pglite";
import { beforeAll, beforeEach, expect, test } from "vitest";
import { addAppointment, cleanPhone, listDay, moveAppointment } from "../src/lib/appointments";
import { addSampleData, setUp } from "../src/lib/db";
import { clinicDay } from "../src/lib/time";

const day = "2026-01-05";
const t = (time: string, d = day) => new Date(`${d}T${time}:00+05:30`);
const now = t("16:00");
const booking = (more = {}) =>
  ({ kind: "phone", name: "Test A", phone: "0700000000", treatment: "filling", day, time: "17:00", ...more });

let db: PGlite;
beforeAll(async () => { db = new PGlite(); await setUp(db); }, 60_000);
beforeEach(async () => { await db.exec("truncate appointments restart identity"); });

test("slot length comes from the treatment", async () => {
  expect(await addAppointment(db, booking({ treatment: "root_canal" }), now)).toEqual({ ok: true });
  const [a] = await listDay(db, day);
  expect(a.endsAt).toEqual(t("18:00"));
  expect(a.minutes).toBe(60);
});

test("overlapping bookings are refused, back-to-back ones are fine", async () => {
  await addAppointment(db, booking(), now);
  expect(await addAppointment(db, booking({ time: "17:15" }), now)).toEqual({ ok: false, error: "errSlotTaken" });
  expect(await addAppointment(db, booking({ time: "17:30" }), now)).toEqual({ ok: true });
});

test("a cancelled slot can be booked again, and then undo is refused", async () => {
  await addAppointment(db, booking(), now);
  await moveAppointment(db, 1, "booked", "cancel", now);
  expect(await addAppointment(db, booking(), now)).toEqual({ ok: true });
  expect(await moveAppointment(db, 1, "cancelled", "undo", now)).toEqual({ ok: false, error: "errSlotTaken" });
});

test("an emergency is accepted during a booked slot", async () => {
  await addAppointment(db, booking({ time: "16:00" }), now);
  expect(await addAppointment(db, booking({ kind: "emergency", phone: "" }), now)).toEqual({ ok: true });
});

test("a walk-in gets the first gap that is long enough", async () => {
  await addAppointment(db, booking({ time: "16:15" }), now);
  await addAppointment(db, booking({ time: "17:00" }), now);
  await addAppointment(db, booking({ kind: "walk_in", phone: "", name: "Walk" }), now);
  const walk = (await listDay(db, day)).find((a) => a.name === "Walk");
  expect(walk?.startsAt).toEqual(t("17:30"));
});

test("wrong input is explained", async () => {
  const error = async (more: object) => {
    const r = await addAppointment(db, booking(more), now);
    return r.ok ? null : r.error;
  };
  expect(await error({ name: "  " })).toBe("errName");
  expect(await error({ phone: "12345" })).toBe("errPhone");
  expect(await error({ treatment: "x" })).toBe("errTreatment");
  expect(await error({ day: "2026-02-31" })).toBe("errTime");
  expect(await error({ time: "15:00" })).toBe("errPast");
});

test("phone numbers are accepted in the usual formats", () => {
  expect(cleanPhone("070 000 0000")).toBe("0700000000");
  expect(cleanPhone("+94700000000")).toBe("0700000000");
});

test("arrived, start, done, and each step can be undone", async () => {
  await addAppointment(db, booking(), now);
  const steps = [["booked", "arrive"], ["arrived", "start"], ["in_chair", "done"],
                 ["done", "undo"], ["in_chair", "undo"], ["arrived", "undo"], ["booked", "no_show"], ["no_show", "undo"]];
  for (const [seen, action] of steps) {
    expect(await moveAppointment(db, 1, seen, action, now)).toEqual({ ok: true });
  }
  expect((await listDay(db, day))[0]).toMatchObject({ status: "booked", startedAt: null });
});

test("an old screen cannot overwrite a newer status", async () => {
  await addAppointment(db, booking(), now);
  await moveAppointment(db, 1, "booked", "arrive", now);
  expect(await moveAppointment(db, 1, "booked", "no_show", now)).toEqual({ ok: false, error: "errChanged" });
  expect(await moveAppointment(db, 1, "constructor", "undo", now)).toEqual({ ok: false, error: "errChanged" });
});

test("one patient in the chair, and yesterday's forgotten one does not block today", async () => {
  const yesterday = "2026-01-04";
  await addAppointment(db, booking({ day: yesterday }), t("16:00", yesterday));
  await moveAppointment(db, 1, "booked", "arrive", t("17:00", yesterday));
  await moveAppointment(db, 1, "arrived", "start", t("17:00", yesterday));
  await addAppointment(db, booking(), now);
  await addAppointment(db, booking({ time: "18:00" }), now);
  for (const id of [2, 3]) await moveAppointment(db, id, "booked", "arrive", now);
  expect(await moveAppointment(db, 2, "arrived", "start", now)).toEqual({ ok: true });
  expect(await moveAppointment(db, 3, "arrived", "start", now)).toEqual({ ok: false, error: "errChairBusy" });
  expect(await moveAppointment(db, 1, "in_chair", "done", now)).toEqual({ ok: true });
});

test("sample data fits the rules at any hour", async () => {
  for (const time of ["00:05", "12:00", "23:55"]) {
    await db.exec("truncate appointments restart identity");
    await addSampleData(db, t(time));
    const rows = await listDay(db, day);
    expect(rows).toHaveLength(7);
    expect(rows.every((r) => clinicDay(r.startsAt) === day)).toBe(true);
  }
});
