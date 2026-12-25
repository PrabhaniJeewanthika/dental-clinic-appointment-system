# Dental Clinic Appointment System

At a dental clinic, a 5:30 pm appointment sometimes starts around 7:00 pm. This project studies that problem as a business analysis case and builds a system that shows patients and the dentist the realistic time.

**Status: in progress.** The clinic screen and patient booking work with invented sample data. It is not ready for real patients yet: see "Before real use" in the design.

## Working now

- Today's queue, with an expected time for each patient that moves when a treatment runs long
- Arrived → Start → Done, with undo
- Phone bookings, walk-ins and emergencies; overlapping bookings are refused
- Clinic login with one shared password; sessions last 12 hours
- Services list, without prices
- Opening hours with open/closed now, contact details, common questions (contact details are samples, kept in `app/src/lib/clinic.ts`)
- Online booking from a phone: service, then day and time, then name and phone number
- A private link for each patient with their expected time, how many are before them, and cancelling
- Sinhala, Tamil and English (translations are drafts awaiting review)

## Next

Dentist interview, turn alerts, follow-up visits, waiting-time reports.

## Documents

- [System design](docs/system-design.md)
- [Clinic screen plan](docs/plans/2026-12-25-clinic-screen.md)

## Run it

Needs Node.js 22.18 or newer.

```
cd app
npm install
npm run set-password
npm run build
npm start
```

`set-password` (or `npm run set-password:window`, a small window on Windows) asks for the clinic password and keeps only its hash, in `app/.env.local`, which Git ignores. Run it again to change the password, then restart the app.

Open http://localhost:3000 for patients and http://localhost:3000/clinic for the clinic. Data is stored in `app/.data`; stop the app and delete that folder to start again with fresh sample data.

`npm start` and `npm test` pass `--liftoff-only` to Node, because the embedded database can otherwise run out of memory on an 8 GB laptop. `npm run dev` (live reload while coding) cannot use that setting, so close other programs first if it stops with "out of memory: Zone".

Checks: `npm test` and `npm run typecheck`

Built with Next.js, TypeScript and PostgreSQL (PGlite), with help from Claude Code.
