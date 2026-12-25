import Link from "next/link";
import { listTreatments } from "@/lib/appointments";
import { getDb } from "@/lib/db";
import { messages, treatmentName, type Messages } from "@/messages";
import { ClinicScene } from "./clinic-scene";
import { AboutClinic } from "./about-clinic";
import { Footer } from "./footer";
import { Header } from "./header";
import { currentLanguage } from "./language";
import { ServicePicture } from "./tooth";

export default async function HomePage() {
  const lang = await currentLanguage();
  const t = messages[lang];
  const treatments = await listTreatments(await getDb());
  return (
    <>
      <Header lang={lang} page="patient" />
      <section className="hero">
        <div>
          <div className="hero-text">
            <h1>{t.heroTitle}</h1>
            <p>{t.heroText}</p>
            <a className="button" href="#services">{t.bookNow}</a>
          </div>
          <ClinicScene />
        </div>
      </section>
      <main>
        <h2 id="services" className="section-title">{t.services}</h2>
        <p className="note">{t.servicesNote}</p>
        <ul className="services">
          {treatments.map(({ id }) => (
            <li key={id}>
              <Link href={`/book?service=${id}`}>
                <ServicePicture id={id} />
                <span className="words">
                  <strong>{treatmentName(t, id)}</strong>
                  <span>{t[`about_${id}` as keyof Messages]}</span>
                  <em>{t.seeTimes}</em>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <AboutClinic t={t} lang={lang} now={new Date()} />
      </main>
      <Footer lang={lang} />
    </>
  );
}
