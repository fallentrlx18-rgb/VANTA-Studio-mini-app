import { createFileRoute } from "@tanstack/react-router";
import { ABOUT, FALLBACK, SEED_FAQS, WELCOME } from "@/lib/content";
import { defaultBookingUntil, todayInTashkent, upcomingWorkSlots } from "@/lib/dates";
import { getSql } from "@/lib/db";
import { isAdminRequest } from "@/lib/admin-session.server";
import { SEED_FORM_FIELDS } from "@/lib/studio-store";

type StateRow = { profile: unknown; faqs: unknown; slots: unknown; form_fields: unknown; bookingUntil: string };

function requireDatabase() {
  if (process.env.NODE_ENV === "production" && !process.env.DATABASE_URL?.trim()) {
    throw new Error("DATABASE_URL is required for persistent production storage");
  }
}

function defaults() {
  const slots = upcomingWorkSlots(4, Array.from({ length: 12 }, (_, i) => `${String(i + 9).padStart(2, "0")}:00`)).map((slot) => ({
    id: `slot-${slot.date}-${slot.time}`,
    ...slot,
    formats: ["zoom", "offline"],
    leadId: null,
  }));
  return {
    profile: {
      name: "Vanta Studio",
      tagline: "Студия, которая начинает с разговора",
      about: ABOUT,
      welcome: WELCOME,
      fallback: FALLBACK,
      city: "Ташкент",
      address: "Адрес офлайн-встречи задаётся в кабинете",
      duration: "40 минут + 20 минут на подготовку",
    },
    faqs: SEED_FAQS,
    formFields: SEED_FORM_FIELDS,
    slots,
    bookingUntil: defaultBookingUntil(),
  };
}

async function loadOrSeed() {
  requireDatabase();
  const sql = await getSql();
  let rows = await sql<StateRow>`select profile, faqs, slots, form_fields as "formFields", booking_until as "bookingUntil" from vanta_studio_state where id = true`;
  if (!rows[0]) {
    const initial = defaults();
    await sql.query(
      "insert into vanta_studio_state (id, profile, faqs, slots, form_fields, booking_until) values (true, $1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb, $5::date) on conflict (id) do nothing",
      [JSON.stringify(initial.profile), JSON.stringify(initial.faqs), JSON.stringify(initial.slots), JSON.stringify(initial.formFields), initial.bookingUntil],
    );
    rows = await sql<StateRow>`select profile, faqs, slots, form_fields as "formFields", booking_until as "bookingUntil" from vanta_studio_state where id = true`;
  }
  return rows[0];
}

export const Route = createFileRoute("/api/studio-state")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const row = await loadOrSeed();
          return Response.json(row);
        } catch (error) {
          console.error("[studio-state] load failed", error);
          return Response.json({ error: "Не удалось загрузить данные студии" }, { status: 503 });
        }
      },
      PUT: async ({ request }) => {
        if (!isAdminRequest(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
        try {
          const payload = await request.json() as { profile?: unknown; faqs?: unknown; slots?: unknown; formFields?: unknown; bookingUntil?: unknown };
          if (!payload.profile || !Array.isArray(payload.faqs) || !Array.isArray(payload.slots) || !Array.isArray(payload.formFields) || typeof payload.bookingUntil !== "string") {
            return Response.json({ error: "Некорректные настройки студии" }, { status: 400 });
          }
          const date = new Date(`${payload.bookingUntil}T12:00:00Z`);
          const maxBookingUntil = `${Number(todayInTashkent().slice(0, 4)) + 1}-12-31`;
          if (!/^\d{4}-\d{2}-\d{2}$/.test(payload.bookingUntil) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== payload.bookingUntil || payload.bookingUntil < todayInTashkent() || payload.bookingUntil > maxBookingUntil) {
            return Response.json({ error: `Крайний срок должен быть между сегодняшним днём и ${maxBookingUntil}` }, { status: 400 });
          }
          if (payload.slots.some((value) => !value || typeof value !== "object" || !/^(0[9]|1\d|20):00$/.test(String((value as Record<string, unknown>).time ?? "")))) {
            return Response.json({ error: "Начало встречи можно задать только каждый час с 09:00 до 20:00" }, { status: 400 });
          }
          const sql = await getSql();
          const currentRows = await sql<{ slots: Array<Record<string, unknown>> }>`
            select slots from vanta_studio_state where id = true
          `;
          const occupied = new Map((currentRows[0]?.slots ?? [])
            .filter((slot) => typeof slot.leadId === "string")
            .map((slot) => [String(slot.id), slot.leadId]));
          const slots = payload.slots.map((slot) => {
            const item = slot as Record<string, unknown>;
            const leadId = occupied.get(String(item.id));
            return leadId ? { ...item, leadId } : { ...item, leadId: null };
          });
          await sql.query(
            `insert into vanta_studio_state (id, profile, faqs, slots, form_fields, booking_until)
             values (true, $1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb, $5::date)
             on conflict (id) do update set profile = excluded.profile, faqs = excluded.faqs,
               slots = excluded.slots, form_fields = excluded.form_fields, booking_until = excluded.booking_until, updated_at = now()`,
            [JSON.stringify(payload.profile), JSON.stringify(payload.faqs), JSON.stringify(slots), JSON.stringify(payload.formFields), payload.bookingUntil],
          );
          return Response.json({ ok: true });
        } catch (error) {
          console.error("[studio-state] save failed", error);
          return Response.json({ error: "Не удалось сохранить настройки" }, { status: 503 });
        }
      },
    },
  },
});
