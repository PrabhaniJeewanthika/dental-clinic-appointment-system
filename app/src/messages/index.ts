import { en, type Messages } from "./en";
import { si } from "./si";
import { ta } from "./ta";

export type { Messages };
export const LANGUAGES = { si: "සිංහල", ta: "தமிழ்", en: "English" } as const;
export type Language = keyof typeof LANGUAGES;
export const messages: Record<Language, Messages> = { si, ta, en };

export const isLanguage = (v: unknown): v is Language => typeof v === "string" && Object.hasOwn(messages, v);

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));

export const treatmentName = (t: Messages, id: string) => t[`t_${id}` as keyof Messages] ?? id;
