# Dental Clinic Appointment System

At a dental clinic, a 5:30 pm appointment sometimes starts around 7:00 pm. This project studies that problem as a business analysis case and builds a system that shows patients and the dentist the realistic time.

**Status: in progress.** The clinic screen works with invented sample data. It is not ready for real patients: there is no login yet.

## Working now

- Today's queue, with an expected time for each patient that moves when a treatment runs long
- Arrived → Start → Done, with undo
- Phone bookings, walk-ins and emergencies; overlapping bookings are refused
- Services list, without prices
- Sinhala, Tamil and English (translations are drafts awaiting review)

## Next

Dentist interview, clinic login, online booking for patients, follow-up visits, waiting-time reports.

## Documents

- [System design](docs/system-design.md)
- [Clinic screen plan](docs/plans/2026-12-25-clinic-screen.md)

## Run it

Needs Node.js 22 or newer.

```
cd app
npm install
npm run build
npm start
```

Open http://localhost:3000. Data is stored in `app/.data`; stop the app and delete that folder to start again with fresh sample data.

`npm start` and `npm test` pass `--liftoff-only` to Node, because the embedded database can otherwise run out of memory on an 8 GB laptop. `npm run dev` (live reload while coding) cannot use that setting, so close other programs first if it stops with "out of memory: Zone".

Checks: `npm test` and `npm run typecheck`

Built with Next.js, TypeScript and PostgreSQL (PGlite), with help from Claude Code.
