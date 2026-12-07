import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, MapPin, Send, Video } from "lucide-react";
import { AdminLink, ClientFrame, TopBar } from "@/components/client-frame";
import { Button } from "@/components/ui/button";
import { compareWhen, isPast, labelDate, labelSlot, parseISODate, phoneDigits, todayInTashkent } from "@/lib/dates";
import { copy, LANGUAGES, LOCALE, localizedFieldText, type CopyKey, type Language } from "@/lib/i18n";
import { ABOUT, FALLBACK, SEED_FAQS, WELCOME } from "@/lib/content";
import {
  useStudio,
  useStudioReady,
  type Faq,
  type Lead,
  type MeetFormat,
  type LeadAnswer,
  type Slot,
} from "@/lib/studio-store";

type Kind = "none" | "about" | "faq" | "format" | "slots" | "form";

type ChatMsg = {
  id: string;
  role: "bot" | "me";
  text: string;
  kind: Kind;
  format?: MeetFormat;
  slotId?: string;
  live: boolean;
  done?: boolean;
};

type TelegramWindow = Window & {
  Telegram?: {
    WebApp?: {
      initData?: string;
      HapticFeedback?: { impactOccurred?: (style: "light") => void };
    };
  };
};

function chatHaptic() {
  if (typeof window === "undefined") return;
  try {
    (window as TelegramWindow).Telegram?.WebApp?.HapticFeedback?.impactOccurred?.("light");
  } catch {
    // Haptics are an optional enhancement; the web app must work without them.
  }
}

function welcomeMsg(text: string): ChatMsg {
  return { id: "welcome", role: "bot", text, kind: "none", live: false };
}

export function ChatApp() {
  const ready = useStudioReady();
  if (!ready) return <ChatBoot />;
  return <ChatLive />;
}

function LanguagePicker({ value, onChange }: { value: Language; onChange: (value: Language) => void }) {
  return (
    <div>
      <select
        className="field field-line !h-10 w-[4.25rem] px-2 text-xs font-semibold"
        aria-label={copy(value, "language")}
        value={value}
        onChange={(event) => onChange(event.target.value as Language)}
      >
        {LANGUAGES.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
      </select>
    </div>
  );
}

function ChatBoot() {
  return (
    <ClientFrame>
      <TopBar action={<AdminLink />} title="Vanta Studio" />
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4">
        <p className="max-w-xs rounded-3xl bg-surface px-4 py-3 whitespace-pre-wrap">{WELCOME}</p>
      </div>
    </ClientFrame>
  );
}

function ChatLive() {
  const seq = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const [language, setLanguage] = useState<Language>("ru");
  const [messages, setMessages] = useState<ChatMsg[]>(() => [
    welcomeMsg(useStudio.getState().profile.welcome),
  ]);

  useEffect(() => {
    const stored = window.localStorage.getItem("vanta-language");
    if (stored === "ru" || stored === "uz" || stored === "en") setLanguage(stored);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("vanta-language", language);
    const profile = useStudio.getState().profile;
    const welcome = profile.welcome === WELCOME ? copy(language, "defaultWelcome") : profile.welcome;
    setMessages((current) => current.map((message) => message.id === "welcome" ? { ...message, text: welcome } : message));
  }, [language]);

  function nextId() {
    seq.current += 1;
    return `m${seq.current}`;
  }

  function append(...next: ChatMsg[]) {
    chatHaptic();
    setMessages((prev) => [...prev.map((msg) => (msg.live ? { ...msg, live: false } : msg)), ...next]);
  }

  function userMsg(text: string): ChatMsg {
    return { id: nextId(), role: "me", text, kind: "none", live: false };
  }

  function botMsg(text: string, kind: Kind = "none", extra?: Partial<ChatMsg>): ChatMsg {
    return { id: nextId(), role: "bot", text, kind, live: kind !== "none", ...extra };
  }

  function openAbout(text = copy(language, "about")) {
    append(userMsg(text), botMsg(copy(language, "aboutShort"), "about"));
  }

  function openFaq(text = copy(language, "questions")) {
    append(userMsg(text), botMsg(copy(language, "faqPrompt"), "faq"));
  }

  function openFormat(text = copy(language, "booking")) {
    append(userMsg(text), botMsg(copy(language, "formatPrompt"), "format"));
  }

  function chooseFormat(format: MeetFormat) {
    const label = format === "zoom" ? "Zoom" : copy(language, "offline");
    const slots = freeSlots(format);
    if (slots.length === 0) {
      append(
        userMsg(label),
        botMsg(
          format === "zoom" ? copy(language, "noZoom") : copy(language, "noOffline"),
          "format",
        ),
      );
      return;
    }
    const profile = useStudio.getState().profile;
    const where =
      format === "zoom"
        ? copy(language, "zoomLinkAfter")
        : profile.address;
    append(userMsg(label), botMsg(`${copy(language, "chooseSlot")} ${where}`, "slots", { format }));
  }

  function chooseSlot(slot: Slot, format: MeetFormat) {
    if (slot.leadId || isPast(slot.date, slot.time)) return;
    append(
      userMsg(labelSlot(slot.date, slot.time, LOCALE[language])),
      botMsg(copy(language, "holdSlot"), "form", {
        format,
        slotId: slot.id,
      }),
    );
  }

  function askFaq(faq: Faq) {
    const localized = localizeSeedFaq(faq, language);
    append(userMsg(localized.q), botMsg(localized.a));
  }

  function onAccepted(lead: Lead) {
    chatHaptic();
    const profile = useStudio.getState().profile;
    const where =
      lead.format === "zoom"
        ? copy(language, "formatZoom")
        : `${copy(language, "formatOffline")} ${profile.address}`;
    const bookedSlot = useStudio.getState().slots.find((slot) => slot.id === lead.slotId);
    const slotLabel = bookedSlot ? labelSlot(bookedSlot.date, bookedSlot.time, LOCALE[language]) : lead.slotLabel;
    const text = `${copy(language, "accepted")}\n${lead.company} · ${copy(language, "bookingAcceptedAt")} ${lead.contactName}.\n${slotLabel}.\n${where}\n${copy(language, "contactNumber")}: ${lead.phone}.`;
    setMessages((prev) => [
      ...prev.map((msg) => (msg.live ? { ...msg, live: false, done: true } : msg)),
      { id: nextId(), role: "bot" as const, text, kind: "none" as const, live: false },
    ]);
  }

  function onAsk(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    const lower = text.toLowerCase();
    if (/^(привет|здравствуйте|здравствуй|добрый день|добрый вечер|доброе утро|hello|hi|salom|assalomu alaykum)[!.?\s]*$/.test(lower)) {
      append(userMsg(text), botMsg(copy(language, "hello")));
      return;
    }
    if (/о студии|о компании|о вас|кто вы|чем занима|about|studio|studiya/.test(lower)) {
      openAbout(text);
      return;
    }
    if (/^вопросы?[!.?\s]*$/.test(lower) || /что умеешь|помощь|questions|help|savollar/.test(lower)) {
      openFaq(text);
      return;
    }
    const faq = matchFaq(text, useStudio.getState().faqs);
    if (faq) {
      append(userMsg(text), botMsg(faq.a));
      return;
    }
    if (/запис|встреч|созвон|свободн|book|meeting|uchrashuv|yozil/.test(lower)) {
      openFormat(text);
      return;
    }
    const fallback = useStudio.getState().profile.fallback;
    append(userMsg(text), botMsg(fallback === FALLBACK ? copy(language, "defaultFallback") : fallback, "faq"));
  }

  const name = useStudio((state) => state.profile.name);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
  }, [messages]);

  return (
    <ClientFrame>
      <TopBar
        title={name.trim() || "Vanta Studio"}
        subtitle={copy(language, "botOnline")}
        action={<div className="flex items-center gap-2"><LanguagePicker value={language} onChange={setLanguage} /><AdminLink label={copy(language, "admin")} /></div>}
      />
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
        {messages.map((msg) => (
          <Message
            key={msg.id}
            msg={msg}
            onFormat={chooseFormat}
            onSlot={chooseSlot}
            onFaq={askFaq}
            onAccepted={onAccepted}
            language={language}
          />
        ))}
        <div ref={endRef} />
      </div>
      <footer className="shrink-0 border-t border-line px-4 py-3">
        <div className="mb-3 flex flex-wrap gap-2">
          <Button tone="quiet" onClick={() => openAbout()}>
            {copy(language, "about")}
          </Button>
          <Button tone="quiet" onClick={() => openFormat()}>
            {copy(language, "booking")}
          </Button>
          <Button tone="quiet" onClick={() => openFaq()}>
            {copy(language, "questions")}
          </Button>
        </div>
        <form onSubmit={onAsk} className="flex gap-2">
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="field field-line min-w-0 flex-1"
            placeholder={copy(language, "askPlaceholder")}
            aria-label={copy(language, "botQuestion")}
          />
          <Button type="submit" tone="accent" className="w-11 px-0" aria-label={copy(language, "send")}>
            <Send className="size-4" />
          </Button>
        </form>
      </footer>
    </ClientFrame>
  );
}

function Message({
  msg,
  onFormat,
  onSlot,
  onFaq,
  onAccepted,
  language,
}: {
  msg: ChatMsg;
  onFormat: (format: MeetFormat) => void;
  onSlot: (slot: Slot, format: MeetFormat) => void;
  onFaq: (faq: Faq) => void;
  onAccepted: (lead: Lead) => void;
  language: Language;
}) {
  const mine = msg.role === "me";
  const widget = msg.kind !== "none";
  return (
    <article
      data-chat-message
      className={
        mine
          ? "chat-message ml-auto w-fit max-w-xs rounded-3xl bg-accent px-4 py-3 text-accent-ink"
          : widget
            ? "chat-message w-full max-w-sm rounded-3xl bg-surface p-2 text-ink"
            : "chat-message w-fit max-w-xs rounded-3xl bg-surface px-4 py-3 text-ink"
      }
    >
      <p className={widget ? "px-2 pt-2 whitespace-pre-wrap break-words" : "whitespace-pre-wrap break-words"}>
        {msg.text}
      </p>
      {msg.kind === "about" ? <AboutCard language={language} /> : null}
      {msg.kind === "faq" ? <FaqList language={language} live={msg.live} onAsk={onFaq} /> : null}
      {msg.kind === "format" && msg.live ? <FormatPicker language={language} onPick={onFormat} /> : null}
      {msg.kind === "slots" && msg.format ? (
        <SlotPicker language={language} format={msg.format} live={msg.live} onPick={(slot) => onSlot(slot, msg.format as MeetFormat)} />
      ) : null}
      {msg.kind === "form" && msg.format && msg.slotId ? (
        msg.live ? (
          <IntakeForm language={language} format={msg.format} slotId={msg.slotId} onAccepted={onAccepted} />
        ) : (
          <p className="px-2 pt-2 text-sm text-muted">{copy(language, msg.done ? "faqSent" : "faqClosed")}</p>
        )
      ) : null}
    </article>
  );
}

function AboutCard({ language }: { language: Language }) {
  const profile = useStudio((state) => state.profile);
  const about = profile.about === ABOUT ? copy(language, "defaultAbout") : profile.about;
  const parts = about
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return (
    <div className="mt-2 rounded-2xl bg-canvas px-3 py-3">
      <p className="font-display text-2xl leading-none">{profile.tagline}</p>
      <div className="mt-3 flex flex-col gap-3 text-sm">
        {parts.map((part, index) => (
          <p key={index}>{part}</p>
        ))}
      </div>
      <dl className="mt-3 flex flex-col gap-2 border-t border-line pt-3 text-sm">
        <div>
          <dt className="text-muted">{copy(language, "duration")}</dt>
          <dd>{profile.duration}</dd>
        </div>
        <div>
          <dt className="text-muted">{copy(language, "city")}</dt>
          <dd>{profile.city}</dd>
        </div>
        <div>
          <dt className="text-muted">{copy(language, "inPerson")}</dt>
          <dd>{profile.address}</dd>
        </div>
      </dl>
    </div>
  );
}

function FaqList({ language, live, onAsk }: { language: Language; live: boolean; onAsk: (faq: Faq) => void }) {
  const faqs = useStudio((state) => state.faqs).filter((faq) => faq.q.trim() && faq.a.trim());
  if (!live) return null;
  if (faqs.length === 0) {
    return <p className="px-2 pt-2 text-sm text-muted">{copy(language, "noFaq")}</p>;
  }
  return (
    <div className="mt-2 flex flex-col gap-1">
      {faqs.map((faq) => (
        <button
          key={faq.id}
          type="button"
          onClick={() => onAsk(faq)}
          className="min-h-11 rounded-2xl bg-canvas px-3 py-2 text-left text-sm hover:bg-raised"
        >
          {localizeSeedFaq(faq, language).q}
        </button>
      ))}
    </div>
  );
}

function localizeSeedFaq(faq: Faq, language: Language): Faq {
  if (language === "ru") return faq;
  const seed = SEED_FAQS.find((item) => item.id === faq.id && item.q === faq.q && item.a === faq.a);
  if (!seed) return faq;
  const keys: Record<string, [CopyKey, CopyKey]> = {
    "faq-work": ["faqWorkQ", "faqWorkA"],
    "faq-meet": ["faqMeetQ", "faqMeetA"],
    "faq-format": ["faqFormatQ", "faqFormatA"],
    "faq-length": ["faqLengthQ", "faqLengthA"],
    "faq-pay": ["faqPayQ", "faqPayA"],
    "faq-prep": ["faqPrepQ", "faqPrepA"],
  };
  const pair = keys[faq.id];
  return pair ? { ...faq, q: copy(language, pair[0]), a: copy(language, pair[1]) } : faq;
}

function FormatPicker({ language, onPick }: { language: Language; onPick: (format: MeetFormat) => void }) {
  return (
    <div className="mt-2 flex flex-col gap-1">
      <button
        type="button"
        onClick={() => onPick("zoom")}
        className="min-h-11 rounded-2xl bg-canvas px-3 py-3 text-left hover:bg-raised"
      >
        <span className="flex items-center gap-2 font-medium">
          <Video className="size-4" />
          Zoom
        </span>
        <span className="mt-1 block text-sm text-muted">{copy(language, "zoomDescription")}</span>
      </button>
      <button
        type="button"
        onClick={() => onPick("offline")}
        className="min-h-11 rounded-2xl bg-canvas px-3 py-3 text-left hover:bg-raised"
      >
        <span className="flex items-center gap-2 font-medium">
          <MapPin className="size-4" />
          {copy(language, "offline")}
        </span>
        <span className="mt-1 block text-sm text-muted">{copy(language, "offlineDescription")}</span>
      </button>
    </div>
  );
}

function SlotPicker({
  language,
  format,
  live,
  onPick,
}: {
  language: Language;
  format: MeetFormat;
  live: boolean;
  onPick: (slot: Slot) => void;
}) {
  const slots = useStudio((state) => state.slots);
  const bookingUntil = useStudio((state) => state.bookingUntil);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = todayInTashkent();
    return useStudio.getState().slots.find((slot) => slot.date >= today && slot.date <= useStudio.getState().bookingUntil && !slot.leadId && slot.formats.includes(format) && !isPast(slot.date, slot.time))?.date ?? today;
  });
  const [time, setTime] = useState("");
  const [month, setMonth] = useState(() => {
    const today = parseISODate(todayInTashkent());
    return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
  });
  if (!live) return null;
  const visible = slots
    .filter((slot) => !slot.leadId && slot.formats.includes(format) && slot.date <= bookingUntil && slot.date >= todayInTashkent() && !isPast(slot.date, slot.time))
    .sort(compareWhen);
  if (visible.length === 0) {
    return <p className="px-2 pt-2 text-sm text-muted">{copy(language, "noDates")}</p>;
  }
  const groups = new Map<string, Slot[]>();
  for (const slot of visible) {
    const list = groups.get(slot.date) ?? [];
    list.push(slot);
    groups.set(slot.date, list);
  }
  const daysWithTimes = groups;
  const selectedTimes = daysWithTimes.get(selectedDate) ?? [];
  const selectedTime = time || selectedTimes[0]?.time || "09:00";
  const matchingSlot = selectedTimes.find((slot) => slot.time === selectedTime);
  const year = month.getUTCFullYear();
  const monthIndex = month.getUTCMonth();
  const monthStart = new Date(Date.UTC(year, monthIndex, 1));
  const firstWeekday = (monthStart.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells = Array.from({ length: firstWeekday + daysInMonth }, (_, index) => index < firstWeekday ? null : index - firstWeekday + 1);
  const today = todayInTashkent();
  const monthDate = `${year}-${String(monthIndex + 1).padStart(2, "0")}-01`;
  const maxMonthDate = `${bookingUntil.slice(0, 7)}-01`;
  const monthName = new Intl.DateTimeFormat(LOCALE[language], { month: "long", year: "numeric", timeZone: "UTC" }).format(month);
  const weekdays = language === "ru" ? ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] : language === "uz" ? ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"] : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

  return (
    <div className="mt-2 flex flex-col gap-4 rounded-2xl bg-canvas p-3">
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-sm font-medium capitalize">{copy(language, "chooseDate")}</p>
          <div className="flex items-center gap-1">
            <button type="button" aria-label={copy(language, "previousMonth")} disabled={monthDate <= `${today.slice(0, 7)}-01`} onClick={() => setMonth(new Date(Date.UTC(year, monthIndex - 1, 1)))} className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-raised disabled:opacity-40"><ChevronLeft className="size-4" /></button>
            <span className="min-w-28 text-center text-sm font-medium capitalize">{monthName}</span>
            <button type="button" aria-label={copy(language, "nextMonth")} disabled={monthDate >= maxMonthDate} onClick={() => setMonth(new Date(Date.UTC(year, monthIndex + 1, 1)))} className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-raised disabled:opacity-40"><ChevronRight className="size-4" /></button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {weekdays.map((day) => <span key={day} className="grid h-8 place-items-center text-xs text-muted">{day}</span>)}
          {cells.map((day, index) => {
            if (!day) return <span key={`empty-${index}`} />;
            const date = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const available = daysWithTimes.has(date) && date >= today && date <= bookingUntil;
            const selected = date === selectedDate;
            return <button key={date} type="button" aria-label={labelDate(date, LOCALE[language])} aria-pressed={selected} disabled={!available} onClick={() => { setSelectedDate(date); setTime(daysWithTimes.get(date)?.[0]?.time ?? ""); }} className={`calendar-day grid size-10 place-items-center rounded-full text-sm tabular-nums ${selected ? "bg-accent font-semibold text-accent-ink" : "text-ink"} ${available && !selected ? "hover:bg-raised" : ""}`}>
              {day}{available && !selected ? <span className="calendar-dot" aria-hidden="true" /> : null}
            </button>;
          })}
        </div>
      </div>
      <label className="flex flex-col gap-2 text-sm text-muted">
        {copy(language, "chooseTime")}
        <input type="time" step={3600} min="09:00" max="20:00" value={selectedTime} onChange={(event) => setTime(event.target.value)} className="field field-line time-picker-clock text-lg tabular-nums" />
      </label>
      <p className="text-xs text-muted">{copy(language, "availableTime")}</p>
      {!matchingSlot ? <p role="status" className="text-sm text-muted">{copy(language, "unavailableTime")}</p> : null}
      <Button tone="accent" disabled={!matchingSlot} onClick={() => matchingSlot && onPick(matchingSlot)}>{copy(language, "confirmTime")}</Button>
    </div>
  );
}

function IntakeForm({
  language,
  format,
  slotId,
  onAccepted,
}: {
  language: Language;
  format: MeetFormat;
  slotId: string;
  onAccepted: (lead: Lead) => void;
}) {
  const sent = useRef(false);
  const [company, setCompany] = useState("");
  const [owner, setOwner] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const formFields = useStudio((state) => state.formFields);
  const [customValues, setCustomValues] = useState<Record<string, string | string[]>>({});

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sent.current || saving) return;
    if (company.trim().length < 2) return setError(copy(language, "companyRequired"));
    if (owner.trim().length < 2) return setError(copy(language, "ownerRequired"));
    if (contactName.trim().length < 2) return setError(copy(language, "contactRequired"));
    if (phoneDigits(phone).length < 10) return setError(copy(language, "phoneRequired"));
    for (const field of formFields) {
      const value = customValues[field.id];
      if (field.required && (!value || (Array.isArray(value) ? value.length === 0 : !value.trim()))) return setError(`${copy(language, "formRequired")}: «${localizedFieldText(language, field.label)}».`);
    }
    const answers: LeadAnswer[] = formFields.map((field) => ({ fieldId: field.id, label: field.label, type: field.type, value: customValues[field.id] ?? "" }));
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/studio-leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          company: company.trim(), owner: owner.trim(), contactName: contactName.trim(),
          phone: phone.trim(), note: note.trim(), format, slotId, answers,
          language,
          telegramInitData: (window as TelegramWindow).Telegram?.WebApp?.initData ?? "",
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(copy(language, "sendFailed"));
      const lead = result.lead as Lead;
      useStudio.setState((state) => ({
        leads: [lead, ...state.leads.filter((item) => item.id !== lead.id)],
        slots: state.slots.map((slot) => slot.id === lead.slotId ? { ...slot, leadId: lead.id } : slot),
      }));
      sent.current = true;
      onAccepted(lead);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : copy(language, "saveFailed"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-2 flex flex-col gap-3 rounded-2xl bg-canvas p-3">
      <Field label={copy(language, "company")} value={company} onChange={setCompany} placeholder={copy(language, "companyPlaceholder")} autoComplete="organization" />
      <Field label={copy(language, "owner")} value={owner} onChange={setOwner} placeholder={copy(language, "ownerPlaceholder")} autoComplete="name" />
      <Field
        label={copy(language, "contact")}
        value={contactName}
        onChange={setContactName}
        placeholder={copy(language, "contactPlaceholder")}
        autoComplete="name"
      />
      <Field label={copy(language, "phone")} value={phone} onChange={setPhone} placeholder={copy(language, "phonePlaceholder")} autoComplete="tel" inputMode="tel" />
      {formFields.map((field) => <label key={field.id} className="flex flex-col gap-2 text-sm text-muted">{localizedFieldText(language, field.label)}{field.required ? " *" : ""}
        {field.type === "select" ? <select className="field field-line" value={typeof customValues[field.id] === "string" ? customValues[field.id] as string : ""} onChange={(e) => setCustomValues((values) => ({ ...values, [field.id]: e.target.value }))}><option value="">{copy(language, "choose")}</option>{field.options.map((option) => <option key={option} value={option}>{localizedFieldText(language, option)}</option>)}</select>
          : field.type === "multiselect" ? <select multiple className="field field-area min-h-24" value={Array.isArray(customValues[field.id]) ? customValues[field.id] as string[] : []} onChange={(e) => setCustomValues((values) => ({ ...values, [field.id]: Array.from(e.target.selectedOptions, (option) => option.value) }))}>{field.options.map((option) => <option key={option} value={option}>{localizedFieldText(language, option)}</option>)}</select>
            : field.type === "textarea" ? <textarea className="field field-area min-h-20" maxLength={4000} value={typeof customValues[field.id] === "string" ? customValues[field.id] as string : ""} onChange={(e) => setCustomValues((values) => ({ ...values, [field.id]: e.target.value }))} />
              : <input className="field field-line" maxLength={1000} value={typeof customValues[field.id] === "string" ? customValues[field.id] as string : ""} onChange={(e) => setCustomValues((values) => ({ ...values, [field.id]: e.target.value }))} />}
      </label>)}
      <label className="flex flex-col gap-2 text-sm text-muted">
        {copy(language, "comment")}
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="field field-area min-h-20"
          placeholder={copy(language, "commentPlaceholder")}
        />
      </label>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      <Button type="submit" tone="accent" disabled={saving}>
        {copy(language, "sendApplication")}
      </Button>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoComplete?: string;
  inputMode?: "tel" | "text";
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-muted">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field field-line"
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
      />
    </label>
  );
}

function freeSlots(format: MeetFormat): Slot[] {
  return useStudio
    .getState()
    .slots.filter((slot) => !slot.leadId && slot.formats.includes(format) && !isPast(slot.date, slot.time))
    .sort(compareWhen);
}

function matchFaq(text: string, faqs: Faq[]): Faq | null {
  const query = faqFeatures(text);
  if (query.length === 0) return null;
  let best: Faq | null = null;
  let bestScore = 0;
  for (const faq of faqs) {
    if (!faq.q.trim() || !faq.a.trim()) continue;
    const question = new Set(faqFeatures(faq.q));
    const answer = new Set(faqFeatures(faq.a));
    let matched = 0;
    for (const feature of query) {
      if (question.has(feature)) matched += 1;
      else if (answer.has(feature)) matched += 0.65;
    }
    const score = matched / query.length;
    if (score > bestScore) {
      bestScore = score;
      best = faq;
    }
  }
  if (!best || bestScore < 0.4) return null;
  return best;
}

const FAQ_STOP_WORDS = new Set([
  "а", "без", "бы", "вам", "вас", "ваш", "вы", "где", "для", "до", "же", "за", "и", "из", "или", "как",
  "к", "ли", "мне", "мы", "на", "над", "наш", "не", "но", "о", "об", "от", "по", "под", "при", "про",
  "с", "со", "так", "то", "у", "что", "это", "этот", "эта", "я",
]);

const FAQ_CONCEPTS: { id: string; terms: string[] }[] = [
  { id: "price", terms: ["цена", "стоимость", "стоить", "платно", "платная", "платный", "оплата", "оплатить", "бесплатно", "бесплатная", "бюджет"] },
  { id: "duration", terms: ["длительность", "длится", "время", "минут", "час", "долго"] },
  { id: "format", terms: ["zoom", "зум", "онлайн", "офлайн", "очно", "видеосвязь", "созвон", "формат", "удаленно"] },
  { id: "meeting", terms: ["встреча", "созвон", "знакомство", "консультация"] },
  { id: "preparation", terms: ["подготовить", "подготовка", "взять", "принести", "с собой", "документы", "анкета"] },
  { id: "studio-work", terms: ["услуги", "занимается", "работаете", "работа", "проект", "студия", "компания"] },
];

const FAQ_SUFFIXES = [
  "иями", "ями", "ами", "ого", "ему", "ому", "ыми", "ими", "ать", "ять", "ить", "еть", "ться", "ется", "атся",
  "иями", "ости", "ость", "ение", "ения", "ов", "ев", "ам", "ям", "ах", "ях", "ой", "ый", "ий", "ая", "яя",
  "ое", "ее", "ую", "юю", "ые", "ие", "ым", "им", "ом", "ем", "ую", "ю", "а", "я", "ы", "и", "е", "о",
];

function normalizeFaqText(text: string) {
  return text.toLowerCase().replace(/ё/g, "е").replace(/[^a-zа-я0-9]+/gi, " ").trim();
}

function stemFaqWord(word: string) {
  for (const suffix of FAQ_SUFFIXES) {
    if (word.length >= suffix.length + 3 && word.endsWith(suffix)) return word.slice(0, -suffix.length);
  }
  return word;
}

function faqFeatures(text: string) {
  const normalized = normalizeFaqText(text);
  const words = normalized.split(/\s+/).filter((word) => word && !FAQ_STOP_WORDS.has(word));
  const features = new Set(words.map(stemFaqWord));
  for (const concept of FAQ_CONCEPTS) {
    if (
      concept.terms.some((term) => {
        const normalizedTerm = normalizeFaqText(term);
        return normalized.includes(normalizedTerm) || words.some((word) => stemFaqWord(word) === stemFaqWord(normalizedTerm));
      })
    ) {
      features.add(`concept:${concept.id}`);
    }
  }
  return [...features];
}
