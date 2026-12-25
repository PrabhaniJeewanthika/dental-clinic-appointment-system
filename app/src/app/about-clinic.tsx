import { clinic } from "@/lib/clinic";
import { openStatus, week } from "@/lib/hours";
import { clinicDay, showDay, showTime, showWeekday } from "@/lib/time";
import { fill, type Language, type Messages } from "@/messages";
import { telLink } from "./footer";

const QUESTIONS = ["change", "family", "cancel", "lost", "phone", "price"] as const;

function statusText(t: Messages, lang: Language, now: Date) {
  const status = openStatus(now);
  if (!status) return t.closed;
  if (status.open) return fill(t.openUntil, { time: showTime(status.at) });
  const day = clinicDay(status.at);
  return fill(t.opensAt, { day: day === clinicDay(now) ? t.today : showDay(day, lang), time: showTime(status.at) });
}

/** Home page sections below the services. */
export function AboutClinic({ t, lang, now }: { t: Messages; lang: Language; now: Date }) {
  const today = clinicDay(now);
  return (
    <>
      <section>
        <h2 className="section-title">{t.howTitle}</h2>
        <ol className="steps">
          <li><strong>{t.how1}</strong><span>{t.how1Text}</span></li>
          <li><strong>{t.how2}</strong><span>{t.how2Text}</span></li>
          <li><strong>{t.how3}</strong><span>{t.how3Text}</span></li>
        </ol>
      </section>

      <section id="visit">
        <h2 className="section-title">{t.visitUs}</h2>
        {clinic.sample && <p className="sample">{t.sampleNote}</p>}
        <div className="visit">
          <div>
            <h3>{t.openingHours}</h3>
            <p className="now">{statusText(t, lang, now)}</p>
            <table className="hours">
              <tbody>
                {week(today).map(({ day, open, close }) => (
                  <tr key={day} aria-current={day === today ? "date" : undefined}>
                    <th scope="row">{showWeekday(day, lang)}</th>
                    <td>{open ? `${showTime(open)} – ${showTime(close)}` : t.closed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3>{t.contact}</h3>
            <p>{clinic.address}</p>
            {clinic.mapUrl && <p><a href={clinic.mapUrl} target="_blank" rel="noreferrer">{t.directions}</a></p>}
            <a className="button" href={telLink}>{fill(t.callClinic, { phone: clinic.phone })}</a>
            <p className="urgent">{t.urgent}</p>
            <h3>{t.dentist}</h3>
            <p><strong>{clinic.dentist}</strong></p>
            <p>{t.dentistText}</p>
          </div>
        </div>
      </section>

      <section id="questions" className="questions">
        <h2 className="section-title">{t.questions}</h2>
        {QUESTIONS.map((q) => (
          <details key={q}><summary>{t[`q_${q}`]}</summary><p>{t[`a_${q}`]}</p></details>
        ))}
      </section>
    </>
  );
}
