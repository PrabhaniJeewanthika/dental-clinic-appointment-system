"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { addAppointment, moveAppointment, type NewAppointment, type Result } from "@/lib/appointments";
import { getDb } from "@/lib/db";
import { isLanguage } from "@/messages";

const text = (form: FormData, key: string) => {
  const v = form.get(key);
  return typeof v === "string" ? v : "";
};

export async function setLanguage(form: FormData) {
  const lang = text(form, "lang");
  if (isLanguage(lang)) {
    (await cookies()).set("lang", lang, { maxAge: 31_536_000, sameSite: "lax", path: "/" });
  }
}

export type AddState = { result: Result; values: NewAppointment; attempt: number } | null;

export async function add(prev: AddState, form: FormData): Promise<AddState> {
  const values: NewAppointment = {
    kind: text(form, "kind"), name: text(form, "name"), phone: text(form, "phone"),
    treatment: text(form, "treatment"), day: text(form, "day"), time: text(form, "time"),
  };
  const result = await addAppointment(await getDb(), values, new Date());
  revalidatePath("/");
  return { result, values, attempt: (prev?.attempt ?? 0) + 1 };
}

export async function move(_prev: Result | null, form: FormData): Promise<Result> {
  const result = await moveAppointment(
    await getDb(), Number(text(form, "id")), text(form, "seen"), text(form, "action"), new Date(),
  );
  revalidatePath("/");
  return result;
}
