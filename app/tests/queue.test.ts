import { expect, test } from "vitest";
import { estimateQueue, waitingOrder, type QueueItem } from "../src/lib/queue";

const t = (time: string) => new Date(`2026-01-05T${time}:00+05:30`);
const item = (id: number, start: string, minutes: number, more: Partial<QueueItem> = {}): QueueItem =>
  ({ id, kind: "phone", status: "booked", startsAt: t(start), startedAt: null, minutes, ...more });

test("on time: expected time is the booked time", () => {
  const r = estimateQueue([item(1, "17:30", 30), item(2, "18:00", 15)], t("17:00"));
  expect(r.expected.get(1)).toEqual(t("17:30"));
  expect(r.expected.get(2)).toEqual(t("18:00"));
  expect(r.lateMinutes).toBe(0);
});

test("a long treatment pushes everyone after it", () => {
  const r = estimateQueue([
    item(1, "16:30", 60, { status: "in_chair", startedAt: t("17:10") }),
    item(2, "17:30", 20, { status: "arrived" }),
    item(3, "17:50", 15),
  ], t("17:20"));
  expect(r.expected.get(2)).toEqual(t("18:10"));
  expect(r.expected.get(3)).toEqual(t("18:30"));
  expect(r.lateMinutes).toBe(40);
});

test("treatment running over its length: the next patient is expected now, not in the past", () => {
  const r = estimateQueue([
    item(1, "16:00", 30, { status: "in_chair", startedAt: t("16:00") }), item(2, "16:30", 15),
  ], t("17:00"));
  expect(r.expected.get(2)).toEqual(t("17:00"));
});

test("an emergency goes first and moves the others back", () => {
  const items = [item(1, "17:00", 30), item(2, "17:05", 30, { kind: "emergency", status: "arrived" })];
  expect(waitingOrder(items).map((i) => i.id)).toEqual([2, 1]);
  const r = estimateQueue(items, t("17:05"));
  expect(r.expected.get(1)).toEqual(t("17:35"));
  expect(r.lateMinutes).toBe(35);
});

test("finished, missed and cancelled patients are not in the queue", () => {
  const r = estimateQueue([
    item(1, "17:00", 30, { status: "done" }), item(2, "17:00", 30, { status: "no_show" }),
    item(3, "17:00", 30, { status: "cancelled" }),
  ], t("17:00"));
  expect(r.expected.size).toBe(0);
});
