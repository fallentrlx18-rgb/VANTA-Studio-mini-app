const MONTHS = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

const WEEKDAYS = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];

export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function labelDate(iso: string): string {
  const d = parseISODate(iso);
  const month = MONTHS[d.getMonth()] ?? "";
  const wd = WEEKDAYS[d.getDay()] ?? "";
  return `${wd}, ${d.getDate()} ${month}`;
}

export function labelSlot(iso: string, time: string): string {
  return `${labelDate(iso)} · ${time}`;
}

export function labelStamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  return `${labelDate(isoDate(d))} · ${time}`;
}

export function isPast(date: string, time: string, now = new Date()): boolean {
  const [hh, mm] = time.split(":").map(Number);
  const d = parseISODate(date);
  d.setHours(hh ?? 0, mm ?? 0, 0, 0);
  return d.getTime() < now.getTime();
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
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 1);
  cursor.setHours(0, 0, 0, 0);
  let guard = 0;
  let foundDays = 0;
  while (foundDays < days && guard < 48) {
    guard += 1;
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) {
      foundDays += 1;
      for (const time of times) out.push({ date: isoDate(cursor), time });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
}

export function phoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}
