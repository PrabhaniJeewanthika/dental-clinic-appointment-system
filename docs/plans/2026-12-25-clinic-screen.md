# Clinic Screen Implementation Plan

**Goal:** A working clinic screen, with invented data, where staff see the day's queue, add bookings and move patients through Arrived → Start → Done in Sinhala, Tamil or English.

**Architecture:** Queue estimates are a pure function. Booking and status rules live in one database module, and the database itself blocks overlaps. The Next.js page only displays results and calls server actions.

**Tech stack:** Next.js (App Router), TypeScript, PGlite (PostgreSQL embedded in Node, so nothing extra to install locally), Vitest.

**Spec:** [system-design.md](../system-design.md), delivery step 1

## Global constraints

- Body text at least 18px; buttons at least 48px high
- All text in `src/messages/{si,ta,en}.ts`; a missing key fails a check
- Clinic time zone: Asia/Colombo
- Invented data only. Treatment lengths are placeholders until the dentist confirms them.

## Review focus (each has a test)

1. A wrong tap: every status change can be undone
2. Two staff screens open at once: a change based on an old status is refused
3. A patient forgotten "in chair" yesterday must not block today
4. An emergency is accepted during a booked slot and moves expected times back
5. Phone numbers typed as `077 123 4567` or `+94771234567` are both accepted

## Tasks

- [x] **1. Queue estimates** · `src/lib/queue.ts`, `tests/queue.test.ts`
  `estimateQueue(items, now): { expected: Map<number, Date>; lateMinutes: number }`
- [x] **2. Bookings and statuses** · `db/schema.sql`, `src/lib/{db,appointments,time}.ts`, `tests/appointments.test.ts`
  `addAppointment(db, input, now)`, `moveAppointment(db, id, seen, action, now)`, `listDay(db, day)`
- [x] **3. Three languages** · `src/messages/*`, `tests/messages.test.ts`
- [x] **4. Clinic screen** · `src/app/*`: patient in the chair, waiting list with expected times, add form, finished list, day navigation, language buttons
- [x] **5. Check in a browser** at 375px and desktop width, in all three languages

## Not in this step

Clinic login, editing treatment lengths and opening hours, next-visit booking, patient booking, reports. **Login must exist before this is put online.**
