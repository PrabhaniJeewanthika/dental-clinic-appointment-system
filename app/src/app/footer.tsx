import Link from "next/link";
import { clinic } from "@/lib/clinic";
import { messages, type Language } from "@/messages";
import { Mark } from "./tooth";

export const telLink = `tel:${clinic.phone.replace(/\s/g, "")}`;

export function Footer({ lang }: { lang: Language }) {
  const t = messages[lang];
  return (
    <footer className="foot">
      <div>
        <div>
          <p className="brand"><Mark />{t.appName}</p>
          <p>{clinic.address}</p>
          <p><a href={telLink}>{clinic.phone}</a></p>
        </div>
        <nav>
          <Link href="/#services">{t.services}</Link>
          <Link href="/#visit">{t.visitUs}</Link>
          <Link href="/#questions">{t.questions}</Link>
        </nav>
        <p className="privacy">{t.privacyNote}</p>
      </div>
    </footer>
  );
}
