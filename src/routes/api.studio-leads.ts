import { createFileRoute } from "@tanstack/react-router";
import { randomUUID } from "node:crypto";
import { getSql } from "@/lib/db";
import { labelSlot, phoneDigits } from "@/lib/dates";
import { isAdminRequest } from "@/lib/admin-session.server";

type LeadRow = {
  id: string; created_at: Date | string; company: string; owner: string;
  contact_name: string; phone: string; note: string; format: "zoom" | "offline";
  slot_id: string; slot_label: string; status: "new" | "confirmed" | "cancelled";
  answers: Array<{ fieldId: string; label: string; type: string; value: string | string[] }>;
};

function requireDatabase() {
  if (process.env.NODE_ENV === "production" && !process.env.DATABASE_URL?.trim()) {
    throw new Error("DATABASE_URL is required for persistent production storage");
  }
}

function serialize(row: LeadRow) {
  return {
    id: row.id,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : new Date(row.created_at).toISOString(),
    company: row.company,
    owner: row.owner,
    contactName: row.contact_name,
    phone: row.phone,
    note: row.note,
    format: row.format,
    slotId: row.slot_id,
    slotLabel: row.slot_label,
    status: row.status,
    answers: row.answers ?? [],
  };
}

export const Route = createFileRoute("/api/studio-leads")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!isAdminRequest(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
        try {
          requireDatabase();
          const sql = await getSql();
          const leads = await sql<LeadRow>`select * from vanta_studio_leads order by created_at desc`;
          const state = await sql`select profile, faqs, slots from vanta_studio_state where id = true`;
          return Response.json({ leads: leads.map(serialize), state: state[0] ?? null });
        } catch (error) {
          console.error("[studio-leads] admin load failed", error);
          return Response.json({ error: "Не удалось загрузить заявки" }, { status: 503 });
        }
      },
      POST: async ({ request }) => {
        try {
          requireDatabase();
          const input = await request.json() as Record<string, unknown>;
          const company = typeof input.company === "string" ? input.company.trim() : "";
          const owner = typeof input.owner === "string" ? input.owner.trim() : "";
          const contactName = typeof input.contactName === "string" ? input.contactName.trim() : "";
          const phone = typeof input.phone === "string" ? input.phone.trim() : "";
          const note = typeof input.note === "string" ? input.note.trim().slice(0, 2000) : "";
          const format = input.format;
          const slotId = typeof input.slotId === "string" ? input.slotId : "";
          if (company.length < 2 || owner.length < 2 || contactName.length < 2 || phoneDigits(phone).length < 10 || !slotId || (format !== "zoom" && format !== "offline")) {
            return Response.json({ error: "Проверьте заполнение анкеты" }, { status: 400 });
          }
          const sql = await getSql();
          const stateRows = await sql<{ slots: Array<Record<string, unknown>>; form_fields: Array<Record<string, unknown>> }>`select slots, form_fields from vanta_studio_state where id = true`;
          const fields = stateRows[0]?.form_fields ?? [];
          const inputAnswers = input.answers;
          if (!Array.isArray(inputAnswers)) return Response.json({ error: "Заполните вопросы анкеты" }, { status: 400 });
          const answers = [] as Array<{ fieldId: string; label: string; type: string; value: string | string[] }>;
          for (const field of fields) {
            const id = String(field.id ?? "");
            const value = inputAnswers.find((item) => item && typeof item === "object" && (item as Record<string, unknown>).fieldId === id) as Record<string, unknown> | undefined;
            const raw = value?.value;
            const normalized = Array.isArray(raw) ? raw.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean) : typeof raw === "string" ? raw.trim().slice(0, 4000) : "";
            const empty = Array.isArray(normalized) ? normalized.length === 0 : !normalized;
            if (field.required && empty) return Response.json({ error: `Заполните поле «${String(field.label)}»` }, { status: 400 });
            if (!empty && (field.type === "select" || field.type === "multiselect")) {
              const selected = Array.isArray(normalized) ? normalized : [normalized];
              const options = Array.isArray(field.options) ? field.options : [];
              if (selected.some((item) => !options.includes(item))) return Response.json({ error: `Проверьте ответ в поле «${String(field.label)}»` }, { status: 400 });
            }
            if (!empty) answers.push({ fieldId: id, label: String(field.label ?? "Вопрос"), type: String(field.type ?? "text"), value: normalized });
          }
          if (inputAnswers.length !== fields.length) return Response.json({ error: "Анкета изменилась. Обновите страницу и заполните её заново." }, { status: 409 });
          const slot = stateRows[0]?.slots?.find((item) => item.id === slotId);
          if (!slot || typeof slot.date !== "string" || typeof slot.time !== "string" || !/^(0[9]|1\d|20):00$/.test(slot.time)) {
            return Response.json({ error: "Это время больше недоступно. Обновите расписание." }, { status: 409 });
          }
          const id = randomUUID();
          const rows = await sql<LeadRow>`
            with claimed as (
              update vanta_studio_state s
              set slots = (
                select jsonb_agg(
                  case when slot->>'id' = ${slotId}
                    then jsonb_set(slot, '{leadId}', to_jsonb(${id}::text), true)
                    else slot end order by ordinal
                )
                from jsonb_array_elements(s.slots) with ordinality as entries(slot, ordinal)
              ), updated_at = now()
              where s.id = true and exists (
                select 1 from jsonb_array_elements(s.slots) slot
                where slot->>'id' = ${slotId}
                  and slot->>'leadId' is null
                  and slot->'formats' @> jsonb_build_array(${format}::text)
                  and ((slot->>'date') || ' ' || (slot->>'time'))::timestamp > now()
              )
              returning id
            ), created as (
              insert into vanta_studio_leads
                (id, company, owner, contact_name, phone, note, format, slot_id, slot_label, status, answers)
              select ${id}, ${company}, ${owner}, ${contactName}, ${phone}, ${note}, ${format},
                ${slotId}, ${labelSlot(slot.date, slot.time)}, 'new', ${JSON.stringify(answers)}::jsonb
              from claimed returning *
            ) select * from created
          `;
          if (!rows[0]) return Response.json({ error: "Это время уже заняли или оно недоступно. Обновите расписание и выберите другое." }, { status: 409 });
          return Response.json({ lead: serialize(rows[0]) }, { status: 201 });
        } catch (error) {
          console.error("[studio-leads] booking failed", error);
          return Response.json({ error: "Не удалось сохранить заявку. Попробуйте ещё раз." }, { status: 503 });
        }
      },
      PATCH: async ({ request }) => {
        if (!isAdminRequest(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
        try {
          requireDatabase();
          const input = await request.json() as { id?: unknown; status?: unknown };
          if (typeof input.id !== "string" || !["new", "confirmed", "cancelled"].includes(String(input.status))) {
            return Response.json({ error: "Некорректное обновление заявки" }, { status: 400 });
          }
          const sql = await getSql();
          const rows = await sql<LeadRow>`update vanta_studio_leads set status = ${input.status}
            where id = ${input.id} returning *`;
          if (!rows[0]) return Response.json({ error: "Заявка не найдена" }, { status: 404 });
          if (input.status === "cancelled") {
            await sql.query(`update vanta_studio_state set slots = (
              select jsonb_agg(case when slot->>'id' = $1 then jsonb_set(slot, '{leadId}', 'null'::jsonb, true) else slot end order by ordinal)
              from jsonb_array_elements(slots) with ordinality as entries(slot, ordinal)
            ), updated_at = now() where id = true`, [rows[0].slot_id]);
          } else {
            await sql.query(`update vanta_studio_state set slots = (
              select jsonb_agg(case when slot->>'id' = $1 then jsonb_set(slot, '{leadId}', to_jsonb($2::text), true) else slot end order by ordinal)
              from jsonb_array_elements(slots) with ordinality as entries(slot, ordinal)
            ), updated_at = now() where id = true and exists (
              select 1 from jsonb_array_elements(slots) slot
              where slot->>'id' = $1 and (slot->>'leadId' is null or slot->>'leadId' = $2)
            )`, [rows[0].slot_id, rows[0].id]);
          }
          return Response.json({ lead: serialize(rows[0]) });
        } catch (error) {
          console.error("[studio-leads] status update failed", error);
          return Response.json({ error: "Не удалось обновить заявку" }, { status: 503 });
        }
      },
    },
  },
});
