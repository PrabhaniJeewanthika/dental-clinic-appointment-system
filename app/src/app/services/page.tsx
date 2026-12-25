import { listTreatments } from "@/lib/appointments";
import { getDb } from "@/lib/db";
import { messages, treatmentName, type Messages } from "@/messages";
import { Header } from "../header";
import { currentLanguage } from "../language";
import { Tooth } from "../tooth";

export default async function ServicesPage() {
  const lang = await currentLanguage();
  const t = messages[lang];
  const treatments = await listTreatments(await getDb());
  return (
    <>
      <Header lang={lang} page="services" />
      <main className="services">
        <div className="intro">
          <Tooth busy />
          <div>
            <h1>{t.services}</h1>
            <p>{t.servicesNote}</p>
          </div>
        </div>
        <dl>
          {treatments.map(({ id }) => (
            <div key={id}>
              <dt>{treatmentName(t, id)}</dt>
              <dd>{t[`about_${id}` as keyof Messages]}</dd>
            </div>
          ))}
        </dl>
      </main>
    </>
  );
}
