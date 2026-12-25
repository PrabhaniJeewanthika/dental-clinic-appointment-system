import Link from "next/link";
import { listTreatments } from "@/lib/appointments";
import { getDb } from "@/lib/db";
import { messages, treatmentName, type Messages } from "@/messages";
import { Header } from "./header";
import { currentLanguage } from "./language";
import { Tooth } from "./tooth";

export default async function HomePage() {
  const lang = await currentLanguage();
  const t = messages[lang];
  const treatments = await listTreatments(await getDb());
  return (
    <>
      <Header lang={lang} page="patient" />
      <main>
        <div className="intro">
          <Tooth busy />
          <div>
            <h1>{t.services}</h1>
            <p>{t.servicesNote}</p>
          </div>
        </div>
        <ul className="services">
          {treatments.map(({ id }) => (
            <li key={id}>
              <Link href={`/book?service=${id}`}>
                <strong>{treatmentName(t, id)}</strong>
                <span>{t[`about_${id}` as keyof Messages]}</span>
                <em>{t.seeTimes}</em>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
