import Link from "next/link";
import { redirect } from "next/navigation";
import { listTreatments } from "@/lib/appointments";
import { getDb } from "@/lib/db";
import { openDays } from "@/lib/patient";
import { clinicTime, showDay, showTime } from "@/lib/time";
import { messages, treatmentName } from "@/messages";
import { Footer } from "../footer";
import { Header } from "../header";
import { currentLanguage } from "../language";
import { ServicePicture } from "../tooth";
import { DetailsForm } from "./details-form";

/** Keeps the times visible on a phone without scrolling past two weeks of days. */
const FIRST_DAYS = 4;

type Params = Record<"service" | "day" | "time", string | string[] | undefined>;

export default async function BookPage({ searchParams }: { searchParams: Promise<Params> }) {
  const { service, day, time } = await searchParams;
  const lang = await currentLanguage();
  const t = messages[lang];
  const db = await getDb();
  const treatment = (await listTreatments(db)).find((x) => x.id === service);
  if (!treatment) redirect("/");

  const days = await openDays(db, treatment.minutes, new Date());
  const chosen = days.find((d) => d.day === day) ?? days[0];
  const start = chosen?.day === day ? chosen.slots.find((s) => clinicTime(s) === time) : undefined;
  const link = (d: string, s?: string) => `/book?service=${treatment.id}&day=${d}${s ? `&time=${s}` : ""}`;
  const dayLink = (d: (typeof days)[number]) => (
    <Link key={d.day} href={link(d.day)} scroll={false} aria-current={d === chosen ? "date" : undefined}>
      {showDay(d.day, lang)}
    </Link>
  );

  return (
    <>
      <Header lang={lang} page="patient" />
      <main className="narrow">
        <p className="picked service">
          <ServicePicture id={treatment.id} />
          <strong>{treatmentName(t, treatment.id)}</strong> <Link href="/">{t.changeService}</Link>
        </p>
        {start ? (
          <>
            <p className="picked">
              <strong>{showDay(chosen.day, lang)}, {showTime(start)}</strong>{" "}
              <Link href={link(chosen.day)}>{t.changeTime}</Link>
            </p>
            <h1>{t.yourDetails}</h1>
            <DetailsForm t={t} treatment={treatment.id} day={chosen.day} time={clinicTime(start)} />
          </>
        ) : (
          <>
            <h1>{t.chooseTime}</h1>
            {!chosen && <p className="empty">{t.noTimes}</p>}
            <div className="days">{days.slice(0, FIRST_DAYS).map(dayLink)}</div>
            {days.length > FIRST_DAYS && (
              <details className="later" open={days.indexOf(chosen) >= FIRST_DAYS}>
                <summary>{t.moreDays}</summary>
                <div className="days">{days.slice(FIRST_DAYS).map(dayLink)}</div>
              </details>
            )}
            {chosen && (
              <>
                <h2>{showDay(chosen.day, lang)}</h2>
                <div className="times">
                  {chosen.slots.map((s) => (
                    <Link key={s.getTime()} href={link(chosen.day, clinicTime(s))}>{showTime(s)}</Link>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </main>
      <Footer lang={lang} />
    </>
  );
}
