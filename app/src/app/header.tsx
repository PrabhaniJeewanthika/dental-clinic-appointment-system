import Link from "next/link";
import { LANGUAGES, messages, type Language } from "@/messages";
import { setLanguage } from "./actions";

export function Header({ lang, page }: { lang: Language; page: "appointments" | "services" }) {
  const t = messages[lang];
  return (
    <header className="top">
      <p className="brand">{t.appName}</p>
      <nav className="pages">
        <Link href="/" aria-current={page === "appointments" ? "page" : undefined}>{t.appointments}</Link>
        <Link href="/services" aria-current={page === "services" ? "page" : undefined}>{t.services}</Link>
      </nav>
      <form action={setLanguage} className="languages">
        {Object.entries(LANGUAGES).map(([id, label]) => (
          <button key={id} name="lang" value={id} lang={id} aria-pressed={id === lang}>{label}</button>
        ))}
      </form>
    </header>
  );
}
