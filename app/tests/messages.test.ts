import { expect, test } from "vitest";
import { messages } from "../src/messages";

const slots = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();

test.each(["si", "ta"] as const)("%s has every text, with the same placeholders", (lang) => {
  expect(Object.keys(messages[lang]).sort()).toEqual(Object.keys(messages.en).sort());
  for (const [key, text] of Object.entries(messages.en)) {
    const translated = messages[lang][key as keyof typeof messages.en];
    expect(translated.trim(), key).not.toBe("");
    expect(slots(translated), key).toEqual(slots(text));
  }
});
