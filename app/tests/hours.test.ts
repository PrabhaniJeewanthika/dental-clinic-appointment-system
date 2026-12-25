import { expect, test } from "vitest";
import { openStatus, week } from "../src/lib/hours";

const at = (s: string) => new Date(`${s}+05:30`);

test("during opening hours it is open until closing time", () => {
  expect(openStatus(at("2026-12-25T16:00:00"))).toEqual({ open: true, at: at("2026-12-25T20:00:00") });
});

test("before opening it opens later the same day", () => {
  expect(openStatus(at("2026-12-25T09:00:00"))).toEqual({ open: false, at: at("2026-12-25T16:00:00") });
});

test("at closing time on Saturday it next opens on Monday", () => {
  expect(openStatus(at("2026-12-26T20:00:00"))).toEqual({ open: false, at: at("2026-12-28T16:00:00") });
});

test("the week starts on Monday and Sunday is closed", () => {
  const days = week("2026-12-25");
  expect(days).toHaveLength(7);
  expect(days[0]).toMatchObject({ day: "2026-12-21", open: at("2026-12-21T16:00:00") });
  expect(days[6]).toEqual({ day: "2026-12-27", open: null, close: null });
});
