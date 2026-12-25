import { addMinutes, MINUTE } from "./time";

export type Status = "booked" | "arrived" | "in_chair" | "done" | "no_show" | "cancelled";
export type Kind = "phone" | "online" | "walk_in" | "emergency";

export type QueueItem = {
  id: number;
  kind: Kind;
  status: Status;
  startsAt: Date;
  startedAt: Date | null;
  minutes: number;
};

export const isWaiting = (i: { status: Status }) => i.status === "booked" || i.status === "arrived";

/** Emergencies go first, then booked time. */
export function waitingOrder<T extends QueueItem>(items: T[]): T[] {
  const rank = (i: QueueItem) => (i.kind === "emergency" ? 0 : 1);
  return items
    .filter(isWaiting)
    .sort((a, b) => rank(a) - rank(b) || a.startsAt.getTime() - b.startsAt.getTime() || a.id - b.id);
}

const latest = (...dates: Date[]) => new Date(Math.max(...dates.map((d) => d.getTime())));

export function estimateQueue(items: QueueItem[], now: Date) {
  let free = now;
  const inChair = items.find((i) => i.status === "in_chair");
  if (inChair?.startedAt) free = latest(now, addMinutes(inChair.startedAt, inChair.minutes));

  const expected = new Map<number, Date>();
  let lateMinutes: number | null = null;
  for (const item of waitingOrder(items)) {
    const start = latest(item.startsAt, free);
    expected.set(item.id, start);
    free = addMinutes(start, item.minutes);
    if (lateMinutes === null && item.kind !== "emergency") {
      lateMinutes = Math.round((start.getTime() - item.startsAt.getTime()) / MINUTE);
    }
  }
  return { expected, lateMinutes: lateMinutes ?? 0 };
}
