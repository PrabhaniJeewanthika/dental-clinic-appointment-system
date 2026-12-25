import type { Metadata } from "next";
import Link from "next/link";
import { listDay, listTreatments, type Appointment } from "@/lib/appointments";
import { getDb } from "@/lib/db";
import { estimateQueue, waitingOrder } from "@/lib/queue";
import { clinicDay, isDay, shiftDay, showDay, showTime } from "@/lib/time";
import { fill, messages, treatmentName, type Messages } from "@/messages";
import { AddForm } from "../add-form";
import { AutoRefresh } from "../auto-refresh";
import { Header } from "../header";
import { currentLanguage } from "../language";
import { requireClinic } from "../session";
import { StatusButtons } from "../status-buttons";
import { ServicePicture, Tooth } from "../tooth";

export const metadata: Metadata = { robots: { index: false } };

function Details({ a, t }: { a: Appointment; t: Messages }) {
  return (
    <p className="details">
      {treatmentName(t, a.treatment)}, {fill(t.minutes, { n: a.minutes })}
      {(a.kind === "walk_in" || a.kind === "online") && <>, {t[a.kind]}</>}
      {a.phone && <a href={`tel:${a.phone}`}>{a.phone}</a>}
    </p>
  );
}

/** Splits "Expected {time}" so the time itself can be large, in any word order. */
function Expected({ text, time }: { text: string; time: string }) {
  const [before, after] = text.split("{time}");
  return <span className="expected">{before}<strong>{time}</strong>{after}</span>;
}

export default async function ClinicPage({ searchParams }: { searchParams: Promise<{ day?: string | string[] }> }) {
  await requireClinic();
  const lang = await currentLanguage();
  const t = messages[lang];
  const now = new Date();
  const today = clinicDay(now);
  const asked = (await searchParams).day;
  const day = isDay(asked) ? asked : today;
  const isToday = day === today;

  const db = await getDb();
  const [items, treatments] = [await listDay(db, day), await listTreatments(db)];
  const waiting = waitingOrder(items);
  const inChair = items.find((i) => i.status === "in_chair");
  const closed = items.filter((i) => ["done", "no_show", "cancelled"].includes(i.status));
  const { expected, lateMinutes } = estimateQueue(items, now);

  return (
    <>
      <AutoRefresh />
      <Header lang={lang} page="clinic" />

      <main>
        <div className="day">
          <div>
            <h1>{showDay(day, lang)}</h1>
            {isToday && (
              <p className={lateMinutes > 0 ? "pace late" : "pace"}>
                {lateMinutes > 0 ? fill(t.late, { n: lateMinutes }) : t.onTime}
              </p>
            )}
          </div>
          <nav>
            <Link href={`/clinic?day=${shiftDay(day, -1)}`}>{t.previousDay}</Link>
            {!isToday && <Link href="/clinic">{t.today}</Link>}
            <Link href={`/clinic?day=${shiftDay(day, 1)}`}>{t.nextDay}</Link>
          </nav>
        </div>

        <div className="columns">
          <div>
            {(isToday || inChair) && (
              <section className="chair" aria-labelledby="chair">
                <Tooth busy={!!inChair} />
                <div>
                <h2 id="chair">{inChair ? t.inChairNow : t.chairEmpty}</h2>
                {inChair && (
                  <>
                    <p className="name">{inChair.name}</p>
                    <Details a={inChair} t={t} />
                    {inChair.startedAt && <p>{fill(t.startedAt, { time: showTime(inChair.startedAt) })}</p>}
                    <StatusButtons id={inChair.id} status="in_chair" t={t} isToday={isToday} />
                  </>
                )}
                </div>
              </section>
            )}

            <section aria-labelledby="waiting" className="queue">
              <h2 id="waiting">{t.waiting} ({waiting.length})</h2>
              {waiting.length === 0 && <p className="empty">{t.waitingEmpty}</p>}
              <ol className="list">
                {waiting.map((a) => (
                  <li key={a.id} className={a.kind === "emergency" ? "emergency" : undefined}>
                    <div className="when">
                      {isToday && <Expected text={t.expectedAt} time={showTime(expected.get(a.id)!)} />}
                      <span>{a.kind === "emergency" ? t.emergency : fill(t.bookedFor, { time: showTime(a.startsAt) })}</span>
                    </div>
                    <ServicePicture id={a.treatment} />
                    <div className="who">
                      <p className="name">{a.name}</p>
                      <Details a={a} t={t} />
                      <p className={`state ${a.status}`}>{t[`status_${a.status}`]}</p>
                    </div>
                    <StatusButtons id={a.id} status={a.status} t={t} isToday={isToday} chairBusy={!!inChair} token={a.token} />
                  </li>
                ))}
              </ol>
            </section>

            {closed.length > 0 && (
              <details className="closed">
                <summary>{t.finished} ({closed.length})</summary>
                <ol className="list">
                  {closed.map((a) => (
                    <li key={a.id}>
                      <div className="when"><span>{fill(t.bookedFor, { time: showTime(a.startsAt) })}</span></div>
                      <ServicePicture id={a.treatment} />
                    <div className="who">
                        <p className="name">{a.name}</p>
                        <Details a={a} t={t} />
                        <p className={`state ${a.status}`}>{t[`status_${a.status}`]}</p>
                      </div>
                      <StatusButtons id={a.id} status={a.status} t={t} isToday={isToday} />
                    </li>
                  ))}
                </ol>
              </details>
            )}
          </div>

          <section className="add" aria-labelledby="add">
            <h2 id="add">{t.addPatient}</h2>
            <AddForm
              key={day} t={t} day={day < today ? today : day} today={today}
              treatments={treatments.map(({ id, minutes }) => ({
                id, label: `${treatmentName(t, id)} (${fill(t.minutes, { n: minutes })})`,
              }))}
            />
          </section>
        </div>
      </main>

      <nav className="quick">
        <a href="#waiting">{t.waiting}</a>
        <a href="#add">{t.addPatient}</a>
      </nav>
    </>
  );
}
