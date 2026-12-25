import Link from "next/link";
import { LANGUAGES, messages, type Language } from "@/messages";
import { logOut, setLanguage } from "./actions";

/** Patient pages never link to the clinic screen. */
export function Header({ lang, page }: { lang: Language; page: "clinic" | "patient" }) {
  const t = messages[lang];
  return (
    <header className="top">
      <p className="brand">{t.appName}</p>
      <nav className="pages">
        {page === "clinic" && <Link href="/clinic">{t.appointments}</Link>}
        <Link href="/">{t.services}</Link>
        {page === "clinic" && <form action={logOut}><button>{t.logOut}</button></form>}
      </nav>
      <form action={setLanguage} className="languages">
        {Object.entries(LANGUAGES).map(([id, label]) => (
          <button key={id} name="lang" value={id} lang={id} aria-pressed={id === lang}>{label}</button>
        ))}
      </form>
    </header>
  );
}
