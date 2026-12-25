# Dental Clinic Appointment System: Design

Status: **Draft, awaiting approval** · 2026-12-25

Labels: **[Observed]** reported by a patient of the clinic · **[Assumption]** to confirm with the dentist · **[Proposal]** our design choice

## 1. Problem

- [Observed] Patients must phone the clinic to get an appointment.
- [Observed] The given time is often not the real time. A 5:30 pm appointment sometimes starts around 7:00 pm, a 90-minute wait.
- [Observed] The clinic does many kinds of treatment, not only braces.
- [Observed] Patients are of all ages, and use Sinhala, Tamil or English.
- [Observed] One dentist works at the clinic.
- [Assumption] Delays come from equal slot lengths for unequal treatments, walk-ins and emergencies, late patients, or a late clinic start. The real cause is **not known yet**.

## 2. Goals

1. Patients can book without phoning.
2. Patients know their realistic time before leaving home.
3. The dentist sees the day at a glance and updates it with one tap.
4. The clinic can measure waiting time and see what causes it.
5. Patients of any age can use it comfortably in Sinhala, Tamil or English.

**Success measure:** median and longest wait (actual start minus booked time), compared before and after. No improvement is claimed until it is measured.

**Not in version 1:** billing, medical records, X-rays, stock, online payment, SMS/WhatsApp messages, multiple branches.

**Failure would be:** more work for the dentist during treatment, or patients who only phone being shut out.

## 3. Users and what they do

**Patient (phone browser, no password)**
- Picks a treatment type, sees only slots long enough for it, and books with name and phone number.
- Receives a private link showing booked time, **expected time now**, and patients ahead (a count, never names).
- Can cancel from the same link.

**Clinic (dentist or assistant, login required)**
- Today's list, with one main button per patient: Arrived → Start → Done. Also: No-show.
- Adds phone bookings, walk-ins and emergencies.
- Books the next visit when marking Done, for braces and other multi-visit treatment.
- Edits treatment durations, opening hours and closed days.

**Reports (clinic login)**
- Waiting time by weekday and treatment, no-shows, planned against actual duration.

## 4. Key screens

```
PATIENT                          CLINIC: TODAY
+------------------------+       +------------------------------------+
| Your appointment       |       | Running 40 min late   [+ Add]      |
| Booked:       5:30 pm  |       | 4:30 Patient A  Filling    [Done]  |
| Expected now: 6:10 pm  |       | 5:00 Patient B  Braces     [Start] |
| 2 patients ahead       |       | 5:30 Patient C  Checkup  [Arrived] |
| [Cancel appointment]   |       | 6:00 Patient D  Root canal         |
+------------------------+       +------------------------------------+
```

### Language and ease of use

- Sinhala, Tamil and English on every screen, patient and clinic. The language button is always visible, and the choice is remembered.
- All text lives in translation files, one per language. A missing translation fails the automated check.
- Sinhala and Tamil text is reviewed by a fluent speaker before real use.
- [Proposal] Booking asks one thing per screen: treatment → day and time → name and phone → confirm.
- [Proposal] Body text at least 18px, buttons at least 48px high, strong contrast, icons always paired with words.
- [Proposal] A family member can book for someone else, such as a child or an older parent.
- [Proposal] Layouts are tested in all three languages, on a small phone and on a computer.

## 5. Main rules [Proposal]

- Slot length comes from the treatment type. Starting values are placeholders until the dentist gives real ones.
- One dentist means one queue: one patient in treatment at a time.
- Two bookings can never overlap; the database enforces this. Emergencies are the exception: they join the queue and push expected times back.
- Expected start = the later of the booked time and the previous patient's expected finish. For the patient in the chair, expected finish = the later of now and start time + treatment length.
- Expected time is labelled an estimate and never shown earlier than the booked time.
- Every status change stores a timestamp. Reports use these.
- Phone booking stays available through the clinic screen.

## 6. Approaches considered

| Approach | For | Against |
|---|---|---|
| **A. Web app: Next.js + PostgreSQL (recommended)** | Patients use it from any phone; online demo; SQL and Power BI analysis | Needs a hosting account |
| B. Flask + SQLite on one laptop | Less code | Patients cannot reach it from home without extra hosting work |
| C. Shared calendar or booking form | Quickest | Cannot show the expected time, which is the main problem |

## 7. Privacy

- Store only name, phone number, treatment type and appointment times. Treatment type is health-related, so all of it is treated as sensitive.
- Development and the public demo use invented data only. No real patient data or clinic name in this repository.
- Before real use: the dentist's agreement, a separate private database, backups, a data retention period, and a check of Sri Lanka's data protection requirements.

## 8. Delivery order

1. Clinic screen: today's list, add booking, statuses
2. Patient booking and private status link
3. Follow-ups and reports
4. Demo with sample data, dentist feedback, changes
5. Real use, only after section 7 is complete

## 9. Questions for the dentist

1. What usually causes the delay: long treatments, emergencies, late patients, or a late start?
2. How long does each common treatment take?
3. Who would press Arrived / Start / Done: the dentist or an assistant?
4. Should online bookings be confirmed automatically or approved by the clinic?

Until answered, version 1 assumes an assistant updates statuses and bookings are confirmed automatically.
