import { createFileRoute } from "@tanstack/react-router";
import { ABOUT, FALLBACK, SEED_FAQS, WELCOME } from "@/lib/content";
import { upcomingWorkSlots } from "@/lib/dates";
import { getSql } from "@/lib/db";
import { isAdminRequest } from "@/lib/admin-session.server";

type StateRow = { profile: unknown; faqs: unknown; slots: unknown };

function requireDatabase() {
  if (process.env.NODE_ENV === "production" && !process.env.DATABASE_URL?.trim()) {
    throw new Error("DATABASE_URL is required for persistent production storage");
  }
}

function defaults() {
  const slots = upcomingWorkSlots(4, ["11:00", "15:00"]).map((slot) => ({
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
      city: "Город пока не указан",
      address: "Адрес офлайн-встречи задаётся в кабинете",
      duration: "40 минут",
    },
    faqs: SEED_FAQS,
    slots,
  };
}

async function loadOrSeed() {
  requireDatabase();
  const sql = await getSql();
  let rows = await sql<StateRow>`select profile, faqs, slots from vanta_studio_state where id = true`;
  if (!rows[0]) {
    const initial = defaults();
    await sql.query(
      "insert into vanta_studio_state (id, profile, faqs, slots) values (true, $1::jsonb, $2::jsonb, $3::jsonb) on conflict (id) do nothing",
      [JSON.stringify(initial.profile), JSON.stringify(initial.faqs), JSON.stringify(initial.slots)],
    );
    rows = await sql<StateRow>`select profile, faqs, slots from vanta_studio_state where id = true`;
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
          const payload = await request.json() as Partial<StateRow>;
          if (!payload.profile || !Array.isArray(payload.faqs) || !Array.isArray(payload.slots)) {
            return Response.json({ error: "Некорректные настройки студии" }, { status: 400 });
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
            `insert into vanta_studio_state (id, profile, faqs, slots)
             values (true, $1::jsonb, $2::jsonb, $3::jsonb)
             on conflict (id) do update set profile = excluded.profile, faqs = excluded.faqs,
               slots = excluded.slots, updated_at = now()`,
            [JSON.stringify(payload.profile), JSON.stringify(payload.faqs), JSON.stringify(slots)],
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

