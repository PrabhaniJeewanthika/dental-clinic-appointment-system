import { cookies } from "next/headers";
import { isLanguage, type Language } from "@/messages";

export async function currentLanguage(): Promise<Language> {
  const saved = (await cookies()).get("lang")?.value;
  return isLanguage(saved) ? saved : "en";
}
