import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isHash } from "@/lib/password";
import { messages } from "@/messages";
import { Header } from "../../header";
import { currentLanguage } from "../../language";
import { isLoggedIn, storedPassword } from "../../session";
import { Tooth } from "../../tooth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { robots: { index: false } };

export default async function LoginPage() {
  if (await isLoggedIn()) redirect("/clinic");
  const lang = await currentLanguage();
  const t = messages[lang];
  return (
    <>
      <Header lang={lang} page="patient" />
      <main className="narrow">
        <div className="login-picture"><Tooth happy /></div>
        <h1>{t.clinicLogin}</h1>
        {isHash(storedPassword()) ? <LoginForm t={t} /> : <p>{t.errNoPassword}</p>}
      </main>
    </>
  );
}
