"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addAppointment, moveAppointment, type ErrorKey, type NewAppointment, type Result } from "@/lib/appointments";
import { getDb } from "@/lib/db";
import { bookOnline, cancelByPatient, type OnlineBooking } from "@/lib/patient";
import { tryLogin, type LoginResult } from "@/lib/login";
import { isLanguage } from "@/messages";
import { endSession, requireClinic, startSession, storedPassword } from "./session";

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

export async function logIn(
  _prev: Exclude<LoginResult, "ok"> | null, form: FormData,
): Promise<Exclude<LoginResult, "ok"> | null> {
  const result = await tryLogin(await getDb(), text(form, "password"), storedPassword(), new Date());
  if (result !== "ok") return result;
  await startSession();
  redirect("/clinic");
}

export async function logOut() {
  await endSession();
  redirect("/clinic/login");
}

export type AddState = { result: Result; values: NewAppointment; attempt: number } | null;

export async function add(prev: AddState, form: FormData): Promise<AddState> {
  await requireClinic();
  const values: NewAppointment = {
    kind: text(form, "kind"), name: text(form, "name"), phone: text(form, "phone"),
    treatment: text(form, "treatment"), day: text(form, "day"), time: text(form, "time"),
  };
  const result = await addAppointment(await getDb(), values, new Date());
  revalidatePath("/clinic");
  return { result, values, attempt: (prev?.attempt ?? 0) + 1 };
}

export async function move(_prev: Result | null, form: FormData): Promise<Result> {
  await requireClinic();
  const result = await moveAppointment(
    await getDb(), Number(text(form, "id")), text(form, "seen"), text(form, "action"), new Date(),
  );
  revalidatePath("/clinic");
  return result;
}

export type BookState = { error: ErrorKey; name: string; phone: string; attempt: number } | null;

export async function book(prev: BookState, form: FormData): Promise<BookState> {
  const input: OnlineBooking = {
    name: text(form, "name"), phone: text(form, "phone"),
    treatment: text(form, "treatment"), day: text(form, "day"), time: text(form, "time"),
  };
  const result = await bookOnline(await getDb(), input, new Date());
  if (!result.ok) {
    return { error: result.error, name: input.name, phone: input.phone, attempt: (prev?.attempt ?? 0) + 1 };
  }
  redirect(`/my/${result.token}`);
}

export async function cancelMine(_prev: Result | null, form: FormData): Promise<Result> {
  const token = text(form, "token");
  const result = await cancelByPatient(await getDb(), token, new Date());
  revalidatePath(`/my/${token}`);
  return result;
}
