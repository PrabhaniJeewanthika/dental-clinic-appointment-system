# Dental Clinic Appointment System

**A business analysis project with a working prototype.** At a dental clinic, a 5:30 pm appointment sometimes starts around 7:00 pm. This project looks at why patients wait, and gives them and the dentist one realistic, live time.

![Home page: "Know your real time before you leave home"](docs/images/home.png)

## The problem

| Who | What happens today |
|---|---|
| Patient | Has to phone to book, then waits without knowing how long |
| Clinic | Long treatments, emergencies and late arrivals may push every later appointment back, and nobody waiting can see it |

The problem was observed as a patient. The causes are still assumptions, and are labelled that way in the design until the dentist confirms them.

## The solution

<img src="docs/images/patient.png" alt="A patient's private page with their expected time and the number of patients before them" width="340" align="right">

**For patients**
- Book from a phone: service, time, name and number
- A private link shows the expected time now and how many patients are before them
- Cancel from the same link, without an account
- Sinhala, Tamil and English

**For the clinic**
- One list for online, phone, walk-in and emergency patients
- One main button per patient: Arrived → Start → Finish
- Expected times move by themselves when a treatment runs long or an emergency arrives
- Overlapping bookings are refused, and the list is protected by a login

<br clear="right">

## Business analysis work

| Step | Where to find it |
|---|---|
| Problem, goals, scope and success measure | [System design](docs/system-design.md), sections 1 and 2 |
| Users, needs and business rules | [System design](docs/system-design.md), sections 3 and 5 |
| Options compared, with a recommendation | [System design](docs/system-design.md), section 6 |
| Privacy and what is needed before real use | [System design](docs/system-design.md), section 7 |
| Stakeholder interview plan: demo script, 6 questions, answer sheet | [Dentist meeting](docs/dentist-demo.md) |

**Success measure:** the median and longest wait, compared before and after. No improvement is claimed until it is measured.

## Status

The prototype works with **invented data only**. The clinic, dentist, address and phone number on the site are not real, and it is not ready for real patients.

**Next:** interview the dentist, confirm the requirements, then turn alerts, follow-up visits and waiting-time reports. The Sinhala and Tamil text still needs a review by fluent speakers.

## Run it

Needs Node.js 22.18 or newer.

```
cd app
npm install
npm run set-password
npm run build
npm start
```

Then open http://localhost:3000 for patients and http://localhost:3000/clinic for the clinic.

<details>
<summary>More about setup</summary>

- `npm run set-password` asks for the clinic password and keeps only its hash, in `app/.env.local`, which Git ignores. On Windows, `npm run set-password:window` does the same in a small window. Restart the app after changing it.
- Data is stored in `app/.data`. Stop the app and delete that folder to start again with fresh sample data.
- The clinic's contact details are in `app/src/lib/clinic.ts`.
- `npm start` and `npm test` pass `--liftoff-only` to Node, because the embedded database can otherwise run out of memory on an 8 GB laptop. `npm run dev` cannot use that setting, so close other programs first if it stops with "out of memory: Zone".
- Checks: `npm test` and `npm run typecheck`

</details>

## Built with

Next.js, React, TypeScript and PostgreSQL (PGlite), tested with Vitest. Developed with help from Claude Code.
