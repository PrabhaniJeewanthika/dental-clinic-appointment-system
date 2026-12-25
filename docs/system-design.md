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

**Not in version 1:** billing, medical records, X-rays, stock, online payment, multiple branches, a separate mobile app (the website is built to work well on phones).

**Failure would be:** more work for the dentist during treatment, or patients who only phone being shut out.

## 3. Users and what they do

**Patient (phone browser, no password)**
- Picks a treatment type, sees only slots long enough for it, and books with name and phone number.
- Receives a private link showing booked time, **expected time now**, and patients ahead (a count, never names).
- Can cancel from the same link.
- Gets an alert on their phone as their turn approaches: "About 30 minutes until your turn". See "Turn alerts".

**Services page**
- Lists each treatment with a one-line description, in all three languages. **No prices**, because they change.
- [Observed] Tooth removal, plates, fillings and nerve fillings are offered, among many others. [Assumption] The other entries are a draft for the dentist to correct.
- The same list feeds the booking form, so a new service appears in both places.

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

- Sinhala, Tamil and English on every screen, patient and clinic. The site opens in English; one tap changes it, the language buttons are always visible, and the choice is remembered.
- All text lives in translation files, one per language. A missing translation fails the automated check.
- Sinhala and Tamil text is reviewed by a fluent speaker before real use.
- [Proposal] Booking asks one thing per screen: treatment → day and time → name and phone → confirm.
- [Proposal] Body text at least 18px, buttons at least 48px high, strong contrast, icons always paired with words.
- [Proposal] A family member can book for someone else, such as a child or an older parent.
- [Proposal] Layouts are tested in all three languages, on a small phone and on a computer.

### Turn alerts

- Requested: the patient's phone shows how long is left until their turn, as a prediction.
- [Proposal] Alert when about 30 minutes remain, again when they are next, and when an already announced time moves by 15 minutes or more. No other alerts.
- The wording always says "about", because the time is an estimate.
- Patients choose to receive alerts, and can stop them.
- Lock-screen text never names the treatment.
- **To decide with the dentist:** browser notifications (no message fee, but the patient must allow them, and iPhones need the site added to the home screen) or SMS (reaches every phone, but each message costs money).

### Look

- Professional and plain: white page, dark teal for actions, serif headings, and plain chart-style pictures without cartoon faces. A small dental mirror moves beside the current patient. Animation stops for people who turn motion off.
- One main button per patient. Less common choices sit under "More options".
- On phones, two fixed buttons jump to the waiting list and the add form.

## 5. Main rules [Proposal]

- Slot length comes from the treatment type. Starting values are placeholders until the dentist gives real ones.
- One dentist means one queue: one patient in treatment at a time.
- Two bookings can never overlap; the database enforces this. Emergencies are the exception: they join the queue and push expected times back.
- Expected start = the later of the booked time and the previous patient's expected finish. For the patient in the chair, expected finish = the later of now and start time + treatment length.
- Expected time is labelled an estimate and never shown earlier than the booked time.
- Every status change stores a timestamp. Reports use these.
- Clinic login: one shared password, chosen by the clinic (at least 10 characters). Only its scrypt hash is stored, outside Git. Sessions last 12 hours; changing the password ends them all.
- After 10 wrong tries in 5 minutes, new logins pause for everyone until 5 minutes pass. People already logged in are not affected.
- One shared password does not show who made a change. Separate staff accounts can come later if the dentist needs that.
- Phone booking stays available through the clinic screen.
- Online booking covers the next 14 days, needs 30 minutes notice, and starts every 15 minutes inside opening hours.
- One phone number can hold 4 upcoming online bookings, so families can book but nobody can fill the diary.
- Patients can cancel until the clinic marks them as arrived.

## 6. Approaches considered

| Approach | For | Against |
|---|---|---|
| **A. Web app: Next.js + PostgreSQL (recommended)** | Patients use it from any phone; online demo; SQL and Power BI analysis | Needs a hosting account |
| B. Flask + SQLite on one laptop | Less code | Patients cannot reach it from home without extra hosting work |
| C. Shared calendar or booking form | Quickest | Cannot show the expected time, which is the main problem |

## 7. Privacy

- Store only name, phone number, treatment type and appointment times. Treatment type is health-related, so all of it is treated as sensitive.
- Development and the public demo use invented data only. No real patient data or clinic name in this repository.
- **Before real use:** HTTPS, the dentist's agreement, a separate private database, backups, a data retention period, and a check of Sri Lanka's data protection requirements.

## 8. Delivery order

1. Clinic screen: today's list, add booking, statuses
2. Patient booking and private status link
3. Turn alerts
4. Follow-ups and reports
5. Demo with sample data, dentist feedback, changes
6. Real use, only after section 7 is complete

## 9. Questions for the dentist

1. What usually causes the delay: long treatments, emergencies, late patients, or a late start?
2. Is the service list right, and how long does each treatment take?
3. Who would press Arrived / Start / Done: the dentist or an assistant?
4. Should online bookings be confirmed automatically or approved by the clinic?
5. What are the opening hours? The draft uses Monday to Saturday, 4:00 pm to 8:00 pm.
6. Should turn alerts be free browser notifications, or SMS that the clinic pays for?

Until answered, version 1 assumes an assistant updates statuses and bookings are confirmed automatically.
