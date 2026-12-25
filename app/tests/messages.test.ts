import { expect, test } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { listTreatments } from "../src/lib/appointments";
import { setUp } from "../src/lib/db";
import { messages } from "../src/messages";

const slots = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();

test("every treatment has a name and a description", async () => {
  const db = new PGlite();
  await setUp(db);
  for (const { id } of await listTreatments(db)) {
    expect(messages.en).toHaveProperty(`t_${id}`);
    expect(messages.en).toHaveProperty(`about_${id}`);
  }
}, 60_000);

test.each(["si", "ta"] as const)("%s has every text, with the same placeholders", (lang) => {
  expect(Object.keys(messages[lang]).sort()).toEqual(Object.keys(messages.en).sort());
  for (const [key, text] of Object.entries(messages.en)) {
    const translated = messages[lang][key as keyof typeof messages.en];
    expect(translated.trim(), key).not.toBe("");
    expect(slots(translated), key).toEqual(slots(text));
  }
});
