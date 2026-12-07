import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ABOUT, FALLBACK, SEED_FAQS, WELCOME } from "@/lib/content";
import { defaultBookingUntil, labelSlot, upcomingWorkSlots } from "@/lib/dates";
import type { Language } from "@/lib/i18n";

export type MeetFormat = "zoom" | "offline";
export type LeadStatus = "new" | "confirmed" | "cancelled";

export type Profile = {
  name: string;
  tagline: string;
  about: string;
  welcome: string;
  fallback: string;
  city: string;
  address: string;
  duration: string;
};

export type Faq = { id: string; q: string; a: string };
export type LeadFormFieldType = "text" | "textarea" | "select" | "multiselect";
export type LeadFormField = {
  id: string;
  label: string;
  type: LeadFormFieldType;
  required: boolean;
  options: string[];
};
export type LeadAnswer = { fieldId: string; label: string; type: LeadFormFieldType; value: string | string[] };

export type Slot = {
  id: string;
  date: string;
  time: string;
  formats: MeetFormat[];
  leadId: string | null;
};

export type Lead = {
  id: string;
  createdAt: string;
  company: string;
  owner: string;
  contactName: string;
  phone: string;
  note: string;
  format: MeetFormat;
  slotId: string;
  slotLabel: string;
  status: LeadStatus;
  answers: LeadAnswer[];
  telegramNotified?: boolean;
  telegramNotificationError?: string;
  language?: Language;
};

export type DraftLead = {
  company: string;
  owner: string;
  contactName: string;
  phone: string;
  note: string;
  format: MeetFormat;
  slotId: string;
  answers: LeadAnswer[];
};

type BookResult = { ok: true; lead: Lead } | { ok: false; reason: string };
type StatusResult = { ok: true } | { ok: false; reason: string };

type Persisted = {
  profile: Profile;
  faqs: Faq[];
  formFields: LeadFormField[];
  slots: Slot[];
  leads: Lead[];
  bookingUntil: string;
};

type StudioState = Persisted & {
  updateProfile: (patch: Partial<Profile>) => void;
  updateBookingUntil: (date: string) => void;
  addFaq: () => void;
  updateFaq: (id: string, patch: Partial<Pick<Faq, "q" | "a">>) => void;
  removeFaq: (id: string) => void;
  addFormField: () => void;
  updateFormField: (id: string, patch: Partial<LeadFormField>) => void;
  removeFormField: (id: string) => void;
  addSlot: (date: string, time: string, formats: MeetFormat[]) => void;
  addWorkWeek: () => void;
  removeSlot: (id: string) => void;
  book: (draft: DraftLead) => BookResult;
  setStatus: (id: string, status: LeadStatus) => StatusResult;
};

export const BOOKING_HOURS = Array.from({ length: 12 }, (_, index) => `${String(index + 9).padStart(2, "0")}:00`);

export const SEED_FORM_FIELDS: LeadFormField[] = [
  { id: "project-category", label: "Категория проекта", type: "select", required: true, options: ["Услуги", "Интернет-магазин", "Образование", "Творческий проект", "IT и технологии", "Другое"] },
  { id: "project-description", label: "Коротко о проекте", type: "textarea", required: true, options: [] },
  { id: "meeting-goal", label: "С какой целью обращаетесь?", type: "textarea", required: true, options: [] },
  { id: "project-link", label: "Сайт или соцсеть", type: "text", required: false, options: [] },
];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "Новая",
  confirmed: "Подтверждена",
  cancelled: "Отклонена",
};

function seedSlots(): Slot[] {
  return upcomingWorkSlots(4, BOOKING_HOURS).map((slot) => ({
    id: `slot-${slot.date}-${slot.time}`,
    date: slot.date,
    time: slot.time,
    formats: ["zoom", "offline"],
    leadId: null,
  }));
}

function seedProfile(): Profile {
  return {
    name: "Vanta Studio",
    tagline: "Студия, которая начинает с разговора",
    about: ABOUT,
    welcome: WELCOME,
    fallback: FALLBACK,
    city: "Ташкент",
    address: "Адрес офлайн-встречи задаётся в кабинете",
    duration: "40 минут + 20 минут на подготовку",
  };
}

function fresh(): Persisted {
  return {
    profile: seedProfile(),
    faqs: SEED_FAQS.map((faq) => ({ ...faq })),
    formFields: SEED_FORM_FIELDS.map((field) => ({ ...field, options: [...field.options] })),
    slots: seedSlots(),
    leads: [],
    bookingUntil: defaultBookingUntil(),
  };
}

function uid(): string {
  return crypto.randomUUID();
}

export const useStudio = create<StudioState>()(
  persist(
    (set, get) => ({
      ...fresh(),
      updateProfile: (patch) => set({ profile: { ...get().profile, ...patch } }),
      updateBookingUntil: (bookingUntil) => set({ bookingUntil }),
      addFaq: () => set({ faqs: [...get().faqs, { id: uid(), q: "", a: "" }] }),
      updateFaq: (id, patch) =>
        set({
          faqs: get().faqs.map((faq) => (faq.id === id ? { ...faq, ...patch } : faq)),
        }),
      removeFaq: (id) => set({ faqs: get().faqs.filter((faq) => faq.id !== id) }),
      addFormField: () => set({ formFields: [...get().formFields, { id: uid(), label: "Новый вопрос", type: "text", required: false, options: [] }] }),
      updateFormField: (id, patch) => set({
        formFields: get().formFields.map((field) => field.id === id ? { ...field, ...patch } : field),
      }),
      removeFormField: (id) => set({ formFields: get().formFields.filter((field) => field.id !== id) }),
      addSlot: (date, time, formats) => {
        if (!date || !time || formats.length === 0 || date > get().bookingUntil) return;
        if (!/^(0[9]|1\d|20):00$/.test(time)) return;
        const existing = get().slots.find((slot) => slot.date === date && slot.time === time);
        if (existing) {
          const merged = Array.from(new Set([...existing.formats, ...formats]));
          set({
            slots: get().slots.map((slot) =>
              slot.id === existing.id ? { ...slot, formats: merged } : slot,
            ),
          });
          return;
        }
        set({
          slots: [
            ...get().slots,
            { id: uid(), date, time, formats: [...formats], leadId: null },
          ],
        });
      },
      addWorkWeek: () => {
        for (const slot of upcomingWorkSlots(5, BOOKING_HOURS)) {
          get().addSlot(slot.date, slot.time, ["zoom", "offline"]);
        }
      },
      removeSlot: (id) => {
        const slot = get().slots.find((item) => item.id === id);
        if (!slot || slot.leadId) return;
        set({ slots: get().slots.filter((item) => item.id !== id) });
      },
      book: (draft) => {
        const slot = get().slots.find((item) => item.id === draft.slotId);
        if (!slot || slot.leadId) return { ok: false, reason: "Это окно уже заняли. Выберите другое." };
        if (!slot.formats.includes(draft.format)) {
          return { ok: false, reason: "На это окно такой формат не открыт." };
        }
        const lead: Lead = {
          id: uid(),
          createdAt: new Date().toISOString(),
          company: draft.company,
          owner: draft.owner,
          contactName: draft.contactName,
          phone: draft.phone,
          note: draft.note,
          format: draft.format,
          slotId: slot.id,
          slotLabel: labelSlot(slot.date, slot.time),
          status: "new",
          answers: draft.answers,
        };
        set({
          leads: [lead, ...get().leads],
          slots: get().slots.map((item) => (item.id === slot.id ? { ...item, leadId: lead.id } : item)),
        });
        return { ok: true, lead };
      },
      setStatus: (id, status) => {
        const lead = get().leads.find((item) => item.id === id);
        if (!lead) return { ok: false, reason: "Заявка не найдена" };
        const slot = get().slots.find((item) => item.id === lead.slotId);
        if (status !== "cancelled" && slot?.leadId && slot.leadId !== lead.id) {
          return { ok: false, reason: "Окно уже занято другой заявкой" };
        }
        set({
          leads: get().leads.map((item) => (item.id === id ? { ...item, status } : item)),
          slots: get().slots.map((item) => {
            if (item.id !== lead.slotId) return item;
            if (status === "cancelled") return { ...item, leadId: null };
            return { ...item, leadId: lead.id };
          }),
        });
        return { ok: true };
      },
    }),
    {
      name: "vanta-studio-v1",
      skipHydration: true,
      version: 1,
      partialize: (state) => ({
        profile: state.profile,
        faqs: state.faqs,
        formFields: state.formFields,
        slots: state.slots,
        leads: state.leads,
        bookingUntil: state.bookingUntil,
      }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<Persisted> | undefined;
        if (!saved?.profile) return current;
        return {
          ...current,
          profile: { ...current.profile, ...saved.profile },
          faqs: Array.isArray(saved.faqs) ? saved.faqs : current.faqs,
          formFields: Array.isArray(saved.formFields) ? saved.formFields : current.formFields,
          slots: Array.isArray(saved.slots) ? saved.slots : current.slots,
          leads: Array.isArray(saved.leads) ? saved.leads : current.leads,
          bookingUntil: typeof saved.bookingUntil === "string" ? saved.bookingUntil : current.bookingUntil,
        };
      },
    },
  ),
);

export function useStudioReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    const finish = () => {
      if (live) setReady(true);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === "vanta-studio-v1") void useStudio.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    void (async () => {
      try {
        await useStudio.persist.rehydrate();
        const response = await fetch("/api/studio-state");
        if (response.ok) {
          const remote = await response.json() as Partial<Persisted>;
          if (remote.profile && Array.isArray(remote.faqs) && Array.isArray(remote.slots)) {
            useStudio.setState({
              profile: remote.profile,
              faqs: remote.faqs,
              formFields: Array.isArray(remote.formFields) ? remote.formFields : useStudio.getState().formFields,
              slots: remote.slots,
              bookingUntil: typeof remote.bookingUntil === "string" ? remote.bookingUntil : useStudio.getState().bookingUntil,
            });
          }
        }
      } catch {
        // Keep the browser draft available if the shared database is temporarily unreachable.
      } finally {
        finish();
      }
    })();
    return () => {
      live = false;
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return ready;
}

export function leadsPlain(leads: Lead[]): string {
  if (leads.length === 0) return "Заявок нет.";
  return leads
    .map((lead) =>
      [
        lead.company,
        `Владелец: ${lead.owner}`,
        `На встрече: ${lead.contactName}`,
        `Телефон: ${lead.phone}`,
        `${lead.format === "zoom" ? "Zoom" : "Офлайн"} · ${lead.slotLabel}`,
        `Статус: ${STATUS_LABEL[lead.status]}`,
        lead.note ? `Комментарий: ${lead.note}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n\n");
}
