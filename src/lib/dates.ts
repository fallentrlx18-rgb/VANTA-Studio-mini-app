export const APP_TIME_ZONE = "Asia/Tashkent";

export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function isoDateUTC(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayInTashkent(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((value) => value.type === type)?.value ?? "00";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function defaultBookingUntil(now = new Date()): string {
  const year = Number(todayInTashkent(now).slice(0, 4)) + 1;
  return `${year}-12-31`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1, 12));
}

export function labelDate(iso: string, locale = "ru-RU"): string {
  const d = parseISODate(iso);
  return new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(d);
}

export function labelSlot(iso: string, time: string, locale = "ru-RU"): string {
  return `${labelDate(iso, locale)} · ${time}`;
}

export function labelStamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: APP_TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
  const date = todayInTashkent(d);
  return `${labelDate(date)} · ${time}`;
}

export function isPast(date: string, time: string, now = new Date()): boolean {
  const dateTime = new Date(`${date}T${time}:00+05:00`);
  return Number.isNaN(dateTime.getTime()) || dateTime.getTime() < now.getTime();
}

export function compareWhen(
  a: { date: string; time: string },
  b: { date: string; time: string },
): number {
  return `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);
}

export function upcomingWorkSlots(
  days: number,
  times: string[],
): { date: string; time: string }[] {
  const out: { date: string; time: string }[] = [];
  const cursor = parseISODate(todayInTashkent());
  cursor.setUTCDate(cursor.getUTCDate() + 1);
  let guard = 0;
  let foundDays = 0;
  while (foundDays < days && guard < 48) {
    guard += 1;
    const day = cursor.getUTCDay();
    if (day !== 0 && day !== 6) {
      foundDays += 1;
      for (const time of times) out.push({ date: isoDateUTC(cursor), time });
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return out;
}

export function phoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}
