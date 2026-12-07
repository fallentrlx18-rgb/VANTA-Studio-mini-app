import { useEffect, useRef, useState, type FormEvent } from "react";
import { MapPin, Send, Video } from "lucide-react";
import { AdminLink, ClientFrame, TopBar } from "@/components/client-frame";
import { Button } from "@/components/ui/button";
import { WELCOME } from "@/lib/content";
import { compareWhen, isPast, labelDate, labelSlot, phoneDigits } from "@/lib/dates";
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
  const [messages, setMessages] = useState<ChatMsg[]>(() => [
    welcomeMsg(useStudio.getState().profile.welcome),
  ]);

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

  function openAbout(text = "О студии") {
    append(userMsg(text), botMsg("Коротко о студии.", "about"));
  }

  function openFaq(text = "Вопросы") {
    append(userMsg(text), botMsg("Частые вопросы. Нажмите — отвечу сразу.", "faq"));
  }

  function openFormat(text = "Запись") {
    append(userMsg(text), botMsg("Куда записать: созвон в Zoom или офлайн?", "format"));
  }

  function chooseFormat(format: MeetFormat) {
    const label = format === "zoom" ? "Zoom" : "Офлайн";
    const slots = freeSlots(format);
    if (slots.length === 0) {
      append(
        userMsg(label),
        botMsg(
          format === "zoom"
            ? "На Zoom свободных окон нет. Можно выбрать офлайн или подождать, пока студия откроет время."
            : "Офлайн-окон нет. Можно выбрать Zoom или подождать новые слоты.",
          "format",
        ),
      );
      return;
    }
    const profile = useStudio.getState().profile;
    const where =
      format === "zoom"
        ? "Ссылку на Zoom пришлём после подтверждения."
        : profile.address;
    append(userMsg(label), botMsg(`Свободное время · ${label}. ${where}`, "slots", { format }));
  }

  function chooseSlot(slot: Slot, format: MeetFormat) {
    if (slot.leadId || isPast(slot.date, slot.time)) return;
    append(
      userMsg(labelSlot(slot.date, slot.time)),
      botMsg("Чтобы удержать окно, заполните анкету. Без неё заявка не создаётся.", "form", {
        format,
        slotId: slot.id,
      }),
    );
  }

  function askFaq(faq: Faq) {
    append(userMsg(faq.q), botMsg(faq.a));
  }

  function onAccepted(lead: Lead) {
    chatHaptic();
    const profile = useStudio.getState().profile;
    const where =
      lead.format === "zoom"
        ? "Формат: Zoom. Ссылку пришлём, когда заявка будет подтверждена."
        : `Формат: офлайн. ${profile.address}`;
    const text = `Заявка принята.\n${lead.company} · на встрече ${lead.contactName}.\n${lead.slotLabel}.\n${where}\nНомер для связи: ${lead.phone}.`;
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
    if (/^(привет|здравствуйте|здравствуй|добрый день|добрый вечер|доброе утро|hello|hi)[!.?\s]*$/.test(lower)) {
      append(userMsg(text), botMsg("На связи. Могу рассказать о студии, ответить на вопрос или записать на встречу."));
      return;
    }
    if (/о студии|о компании|о вас|кто вы|чем занима/.test(lower)) {
      openAbout(text);
      return;
    }
    if (/^вопросы?[!.?\s]*$/.test(lower) || /что умеешь|помощь/.test(lower)) {
      openFaq(text);
      return;
    }
    const faq = matchFaq(text, useStudio.getState().faqs);
    if (faq) {
      append(userMsg(text), botMsg(faq.a));
      return;
    }
    if (/запис|встреч|созвон|свободн/.test(lower)) {
      openFormat(text);
      return;
    }
    append(userMsg(text), botMsg(useStudio.getState().profile.fallback, "faq"));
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
        action={<AdminLink />}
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
          />
        ))}
        <div ref={endRef} />
      </div>
      <footer className="shrink-0 border-t border-line px-4 py-3">
        <div className="mb-3 flex flex-wrap gap-2">
          <Button tone="quiet" onClick={() => openAbout()}>
            О студии
          </Button>
          <Button tone="quiet" onClick={() => openFormat()}>
            Запись
          </Button>
          <Button tone="quiet" onClick={() => openFaq()}>
            Вопросы
          </Button>
        </div>
        <form onSubmit={onAsk} className="flex gap-2">
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="field field-line min-w-0 flex-1"
            placeholder="Напишите вопрос"
            aria-label="Вопрос боту"
          />
          <Button type="submit" tone="accent" className="w-11 px-0" aria-label="Отправить">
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
}: {
  msg: ChatMsg;
  onFormat: (format: MeetFormat) => void;
  onSlot: (slot: Slot, format: MeetFormat) => void;
  onFaq: (faq: Faq) => void;
  onAccepted: (lead: Lead) => void;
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
      {msg.kind === "about" ? <AboutCard /> : null}
      {msg.kind === "faq" ? <FaqList live={msg.live} onAsk={onFaq} /> : null}
      {msg.kind === "format" && msg.live ? <FormatPicker onPick={onFormat} /> : null}
      {msg.kind === "slots" && msg.format ? (
        <SlotPicker format={msg.format} live={msg.live} onPick={(slot) => onSlot(slot, msg.format as MeetFormat)} />
      ) : null}
      {msg.kind === "form" && msg.format && msg.slotId ? (
        msg.live ? (
          <IntakeForm format={msg.format} slotId={msg.slotId} onAccepted={onAccepted} />
        ) : (
          <p className="px-2 pt-2 text-sm text-muted">{msg.done ? "Анкета отправлена" : "Анкета закрыта"}</p>
        )
      ) : null}
    </article>
  );
}

function AboutCard() {
  const profile = useStudio((state) => state.profile);
  const parts = profile.about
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
          <dt className="text-muted">Длительность</dt>
          <dd>{profile.duration}</dd>
        </div>
        <div>
          <dt className="text-muted">Город</dt>
          <dd>{profile.city}</dd>
        </div>
        <div>
          <dt className="text-muted">Офлайн</dt>
          <dd>{profile.address}</dd>
        </div>
      </dl>
    </div>
  );
}

function FaqList({ live, onAsk }: { live: boolean; onAsk: (faq: Faq) => void }) {
  const faqs = useStudio((state) => state.faqs).filter((faq) => faq.q.trim() && faq.a.trim());
  if (!live) return null;
  if (faqs.length === 0) {
    return <p className="px-2 pt-2 text-sm text-muted">Вопросов пока нет — их добавляют в админке.</p>;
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
          {faq.q}
        </button>
      ))}
    </div>
  );
}

function FormatPicker({ onPick }: { onPick: (format: MeetFormat) => void }) {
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
        <span className="mt-1 block text-sm text-muted">Созвон, ссылку пришлём после подтверждения</span>
      </button>
      <button
        type="button"
        onClick={() => onPick("offline")}
        className="min-h-11 rounded-2xl bg-canvas px-3 py-3 text-left hover:bg-raised"
      >
        <span className="flex items-center gap-2 font-medium">
          <MapPin className="size-4" />
          Офлайн
        </span>
        <span className="mt-1 block text-sm text-muted">Встреча по адресу студии</span>
      </button>
    </div>
  );
}

function SlotPicker({
  format,
  live,
  onPick,
}: {
  format: MeetFormat;
  live: boolean;
  onPick: (slot: Slot) => void;
}) {
  const slots = useStudio((state) => state.slots);
  if (!live) return null;
  const visible = slots
    .filter((slot) => !slot.leadId && slot.formats.includes(format) && !isPast(slot.date, slot.time))
    .sort(compareWhen);
  if (visible.length === 0) {
    return <p className="px-2 pt-2 text-sm text-muted">Свободных окон не осталось.</p>;
  }
  const groups = new Map<string, Slot[]>();
  for (const slot of visible) {
    const list = groups.get(slot.date) ?? [];
    list.push(slot);
    groups.set(slot.date, list);
  }
  return (
    <div className="mt-2 flex flex-col gap-3">
      {Array.from(groups.entries()).map(([date, items]) => (
        <div key={date}>
          <p className="px-2 pb-1 text-sm text-muted">{labelDate(date)}</p>
          <div className="flex flex-col gap-1">
            {items.map((slot) => (
              <button
                key={slot.id}
                type="button"
                onClick={() => onPick(slot)}
                className="h-11 rounded-2xl bg-canvas px-3 text-left text-sm tabular-nums hover:bg-raised"
              >
                {slot.time}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function IntakeForm({
  format,
  slotId,
  onAccepted,
}: {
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
    if (company.trim().length < 2) return setError("Укажите компанию.");
    if (owner.trim().length < 2) return setError("Кто владелец или руководитель?");
    if (contactName.trim().length < 2) return setError("С кем будет разговор?");
    if (phoneDigits(phone).length < 10) return setError("Нужен номер: хотя бы 10 цифр.");
    for (const field of formFields) {
      const value = customValues[field.id];
      if (field.required && (!value || (Array.isArray(value) ? value.length === 0 : !value.trim()))) return setError(`Заполните поле «${field.label}».`);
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
          telegramInitData: (window as TelegramWindow).Telegram?.WebApp?.initData ?? "",
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Не удалось отправить заявку");
      const lead = result.lead as Lead;
      useStudio.setState((state) => ({
        leads: [lead, ...state.leads.filter((item) => item.id !== lead.id)],
        slots: state.slots.map((slot) => slot.id === lead.slotId ? { ...slot, leadId: lead.id } : slot),
      }));
      sent.current = true;
      onAccepted(lead);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось сохранить заявку. Попробуйте ещё раз.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-2 flex flex-col gap-3 rounded-2xl bg-canvas p-3">
      <Field label="Компания" value={company} onChange={setCompany} placeholder="Название" autoComplete="organization" />
      <Field label="Владелец" value={owner} onChange={setOwner} placeholder="Кто принимает решения" autoComplete="name" />
      <Field
        label="С кем разговор"
        value={contactName}
        onChange={setContactName}
        placeholder="Кто будет на встрече"
        autoComplete="name"
      />
      <Field label="Телефон" value={phone} onChange={setPhone} placeholder="+7 …" autoComplete="tel" inputMode="tel" />
      {formFields.map((field) => <label key={field.id} className="flex flex-col gap-2 text-sm text-muted">{field.label}{field.required ? " *" : ""}
        {field.type === "select" ? <select className="field field-line" value={typeof customValues[field.id] === "string" ? customValues[field.id] as string : ""} onChange={(e) => setCustomValues((values) => ({ ...values, [field.id]: e.target.value }))}><option value="">Выберите</option>{field.options.map((option) => <option key={option} value={option}>{option}</option>)}</select>
          : field.type === "multiselect" ? <select multiple className="field field-area min-h-24" value={Array.isArray(customValues[field.id]) ? customValues[field.id] as string[] : []} onChange={(e) => setCustomValues((values) => ({ ...values, [field.id]: Array.from(e.target.selectedOptions, (option) => option.value) }))}>{field.options.map((option) => <option key={option} value={option}>{option}</option>)}</select>
            : field.type === "textarea" ? <textarea className="field field-area min-h-20" maxLength={4000} value={typeof customValues[field.id] === "string" ? customValues[field.id] as string : ""} onChange={(e) => setCustomValues((values) => ({ ...values, [field.id]: e.target.value }))} />
              : <input className="field field-line" maxLength={1000} value={typeof customValues[field.id] === "string" ? customValues[field.id] as string : ""} onChange={(e) => setCustomValues((values) => ({ ...values, [field.id]: e.target.value }))} />}
      </label>)}
      <label className="flex flex-col gap-2 text-sm text-muted">
        Комментарий
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="field field-area min-h-20"
          placeholder="Задача в двух словах, можно пустым"
        />
      </label>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      <Button type="submit" tone="accent" disabled={saving}>
        Отправить анкету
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
