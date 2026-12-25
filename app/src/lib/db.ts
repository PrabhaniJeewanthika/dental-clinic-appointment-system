import { readFile } from "node:fs/promises";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { addMinutes, clinicDay, MINUTE } from "./time";

// Placeholder lengths until the dentist gives real ones.
const TREATMENTS: [string, number][] = [
  ["checkup", 15], ["braces", 20], ["cleaning", 30], ["filling", 30], ["extraction", 30], ["root_canal", 60],
];

export async function setUp(db: PGlite) {
  await db.exec(await readFile(path.join(process.cwd(), "db", "schema.sql"), "utf8"));
  for (const [id, minutes] of TREATMENTS) {
    await db.query("insert into treatments values ($1, $2) on conflict (id) do nothing", [id, minutes]);
  }
}

/** Invented patients around the current time, with the clinic running late. */
export async function addSampleData(db: PGlite, realNow: Date) {
  const midnight = Date.parse(`${clinicDay(realNow)}T00:00:00+05:30`);
  const hour = 60 * MINUTE;
  const clamped = Math.min(Math.max(realNow.getTime(), midnight + 3 * hour), midnight + 20 * hour);
  const now = new Date(Math.floor(clamped / (5 * MINUTE)) * 5 * MINUTE);

  // name, treatment, kind, slot start, length, status, arrived, started, finished (minutes from now)
  const rows: [string, string, string, number, number, string, number | null, number | null, number | null][] = [
    ["Sample Nimal", "filling", "phone", -120, 30, "done", -125, -110, -70],
    ["Sample Kavitha", "checkup", "phone", -90, 15, "no_show", null, null, null],
    ["Sample Ruwan", "root_canal", "phone", -75, 60, "in_chair", -80, -40, null],
    ["Sample Fathima", "braces", "phone", -15, 20, "arrived", -20, null, null],
    ["Sample Kumar", "checkup", "phone", 5, 15, "arrived", -5, null, null],
    ["Sample Sanduni", "cleaning", "phone", 20, 30, "booked", null, null, null],
    ["Sample Priya", "extraction", "phone", 60, 30, "booked", null, null, null],
  ];
  const at = (m: number | null) => (m === null ? null : addMinutes(now, m).toISOString());
  for (const [i, [name, treatment, kind, start, length, status, arrived, started, finished]] of rows.entries()) {
    await db.query(
      `insert into appointments (patient_name, phone, treatment_id, kind, day, starts_at, ends_at,
                                 status, arrived_at, started_at, finished_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [name, `070000000${i}`, treatment, kind, clinicDay(now), at(start), at(start + length),
       status, at(arrived), at(started), at(finished)],
    );
  }
}

async function open() {
  const dir = path.join(process.cwd(), ".data");
  mkdirSync(dir, { recursive: true });
  const db = new PGlite(path.join(dir, "clinic"));
  await setUp(db);
  const { rows } = await db.query("select 1 from appointments limit 1");
  if (!rows.length) await addSampleData(db, new Date());
  return db;
}

// Keep one connection when the dev server reloads this file.
const store = globalThis as unknown as { clinicDb?: Promise<PGlite> };
export function getDb() {
  store.clinicDb ??= open().catch((e) => { store.clinicDb = undefined; throw e; });
  return store.clinicDb;
}
