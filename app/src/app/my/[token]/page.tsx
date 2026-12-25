import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/lib/db";
import { patientView, type PatientView } from "@/lib/patient";
import { clinicDay, MINUTE, showDay, showTime } from "@/lib/time";
import { fill, messages, treatmentName, type Messages } from "@/messages";
import { AutoRefresh } from "../../auto-refresh";
import { Footer } from "../../footer";
import { Header } from "../../header";
import { currentLanguage } from "../../language";
import { QueuePicture, ServicePicture, Tooth } from "../../tooth";
import { CancelForm } from "./cancel-form";
import { SaveLink } from "./save-link";

// The address is private: keep it out of search engines and other sites' logs.
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Rounded to 5 minutes, because the time is only an estimate. */
function timeLeft(t: Messages, expected: Date, now: Date) {
  const total = Math.max(5, Math.round((expected.getTime() - now.getTime()) / MINUTE / 5) * 5);
  const [h, m] = [Math.floor(total / 60), total % 60];
  return fill(t.timeLeft, { time: h ? fill(t.hoursMinutes, { h, m }) : fill(t.minutes, { n: m }) });
}

function headline(t: Messages, view: PatientView, now: Date) {
  const { appointment, queue, day } = view;
  switch (appointment.status) {
    case "in_chair": return t.yourTurn;
    case "done": return t.visitFinished;
    case "no_show": return t.visitMissed;
    case "cancelled": return t.visitCancelled;
  }
  if (queue) return queue.ahead === 0 && queue.expected <= now ? t.youAreNext : timeLeft(t, queue.expected, now);
  return day < clinicDay(now) ? t.visitPast : t.yourAppointment;
}

export default async function MyAppointmentPage({ params }: { params: Promise<{ token: string }> }) {
  const lang = await currentLanguage();
  const t = messages[lang];
  const now = new Date();
  const view = await patientView(await getDb(), (await params).token, now);
  if (!view) {
    return (
      <>
        <Header lang={lang} page="patient" />
        <main className="narrow"><h1>{t.linkNotFound}</h1><Link href="/">{t.bookAnother}</Link></main>
        <Footer lang={lang} />
      </>
    );
  }

  const { appointment: a, day, queue } = view;
  const upcoming = (a.status === "booked" || a.status === "arrived") && day >= clinicDay(now);
  return (
    <>
      <AutoRefresh />
      <Header lang={lang} page="patient" />
      <main className="narrow">
        <section className="turn">
          <Tooth busy={a.status === "in_chair"} />
          <div>
            <h1>{headline(t, view, now)}</h1>
            {upcoming && a.status === "booked" && <p>{t.isBooked}</p>}
            {queue && queue.ahead > 0 && (
              <p>{queue.ahead === 1 ? t.aheadOne : fill(t.aheadMany, { n: queue.ahead })}</p>
            )}
          </div>
        </section>

        {queue && queue.ahead > 0 && <QueuePicture ahead={queue.ahead} />}

        <dl className="facts">
          {queue && <div className="big"><dt>{t.expectedTime}</dt><dd>{showTime(queue.expected)}</dd></div>}
          <div><dt>{t.bookedTime}</dt><dd>{showDay(day, lang)}, {showTime(a.startsAt)}</dd></div>
          <div><dt>{t.treatment}</dt><dd className="with-picture"><ServicePicture id={a.treatment} />{treatmentName(t, a.treatment)}</dd></div>
          <div><dt>{t.patientName}</dt><dd>{a.name}</dd></div>
        </dl>

        {upcoming ? (
          <>
            <p className="note">{queue ? t.estimateNote : t.laterDay}</p>
            <SaveLink t={t} />
            {a.status === "booked" && <CancelForm t={t} token={a.token} />}
          </>
        ) : a.status !== "in_chair" && <Link href="/">{t.bookAnother}</Link>}
      </main>
      <Footer lang={lang} />
    </>
  );
}
