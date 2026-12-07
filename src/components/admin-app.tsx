import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Plus, Trash2 } from "lucide-react";
import { Mark } from "@/components/mark";
import { Button, buttonStyles } from "@/components/ui/button";
import { compareWhen, defaultBookingUntil, isoDateUTC, isPast, labelDate, labelSlot, labelStamp, todayInTashkent } from "@/lib/dates";
import {
  leadsPlain,
  STATUS_LABEL,
  useStudio,
  useStudioReady,
  type LeadStatus,
  type LeadFormFieldType,
  type MeetFormat,
} from "@/lib/studio-store";

type Tab = "studio" | "bot" | "slots" | "form" | "leads" | "logins";

const TABS: { id: Tab; label: string }[] = [
  { id: "studio", label: "Студия" },
  { id: "bot", label: "Бот" },
  { id: "slots", label: "Время" },
  { id: "form", label: "Анкета" },
  { id: "leads", label: "Заявки" },
  { id: "logins", label: "Входы" },
];

export function AdminApp() {
  const ready = useStudioReady();
  const [authenticated, setAuthenticated] = useState(false);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    fetch("/api/admin-session").then((response) => response.json())
      .then((data: { authenticated?: boolean }) => setAuthenticated(Boolean(data.authenticated)))
      .catch(() => setAuthenticated(false)).finally(() => setChecked(true));
  }, []);
  if (!checked) return <AdminBoot />;
  if (!authenticated) return <AdminLogin onSuccess={() => setAuthenticated(true)} />;
  if (!ready) return <AdminBoot />;
  return <AdminLive />;
}

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin-session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Не удалось войти");
      onSuccess();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ошибка входа");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-5 text-ink">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl border border-line bg-surface p-6">
        <p className="text-xs font-medium tracking-widest text-muted">VANTA STUDIO</p>
        <h1 className="mt-3 font-display text-4xl leading-none">Вход в кабинет</h1>
        <label className="mt-6 block text-sm text-muted" htmlFor="admin-password">Пароль администратора</label>
        <input id="admin-password" className="field field-line mt-2" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
        <Button className="mt-5 w-full" type="submit" disabled={busy}>{busy ? "Проверяем…" : "Войти"}</Button>
      </form>
    </main>
  );
}

function AdminBoot() {
  return (
    <main className="min-h-dvh bg-canvas px-5 py-8 text-ink">
      <p className="text-xs font-medium tracking-widest text-muted">VANTA STUDIO</p>
      <h1 className="mt-3 font-display text-4xl leading-none">Кабинет</h1>
      <p className="mt-4 max-w-xl text-muted">Тексты бота, окна для встреч и входящие анкеты.</p>
    </main>
  );
}

function AdminLive() {
  const [tab, setTab] = useState<Tab>("leads");
  const [saveStatus, setSaveStatus] = useState("Загружаем данные…");
  const newCount = useStudio((state) => state.leads.filter((lead) => lead.status === "new").length);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let unsubscribe: (() => void) | undefined;
    void fetch("/api/studio-leads").then(async (response) => {
      if (!response.ok) throw new Error("Не удалось загрузить заявки из базы");
      const data = await response.json() as { leads: import("@/lib/studio-store").Lead[] };
      if (active) useStudio.setState({ leads: data.leads });
      if (active) setSaveStatus("Данные загружены");
      unsubscribe = useStudio.subscribe((state) => {
        if (timer) clearTimeout(timer);
        setSaveStatus("Сохраняем…");
        timer = setTimeout(() => {
          void fetch("/api/studio-state", {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ profile: state.profile, faqs: state.faqs, slots: state.slots, formFields: state.formFields, bookingUntil: state.bookingUntil }),
          }).then((response) => { if (!response.ok) throw new Error(); setSaveStatus("Все изменения сохранены"); })
            .catch(() => setSaveStatus("Не удалось сохранить. Проверьте соединение и обновите страницу."));
        }, 350);
      });
    }).catch((error) => console.error("[admin] shared data unavailable", error));
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
      unsubscribe?.();
    };
  }, []);
  return (
    <main className="min-h-dvh bg-canvas text-ink">
      <header className="flex h-16 items-center justify-between gap-3 border-b border-line px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Mark className="size-9" />
          <div className="min-w-0">
            <p className="truncate font-display text-xl leading-none">Кабинет</p>
            <p className="truncate text-sm text-muted">Vanta Studio</p>
          </div>
        </div>
        <Link to="/" className={buttonStyles({ tone: "quiet" })}>
          Как клиент
        </Link>
      </header>
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6">
        <div>
          <p className="text-xs font-medium tracking-widest text-muted">VANTA STUDIO</p>
          <h1 className="mt-2 font-display text-4xl leading-none">Настройка бота</h1>
          <p className="mt-3 max-w-2xl text-sm text-muted">
            Заявки, настройки анкеты, расписание и тексты сохраняются в общей базе данных.
          </p>
        </div>
        <Stats />
        <p aria-live="polite" className="text-xs text-muted">{saveStatus}</p>
        <div className="flex flex-wrap gap-2" role="tablist">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={buttonStyles({ tone: tab === item.id ? "accent" : "quiet" })}
            >
              {item.label}
              {item.id === "leads" && newCount > 0 ? ` · ${newCount}` : ""}
            </button>
          ))}
        </div>
        <div className={tab === "studio" ? "block" : "hidden"}>
          <StudioPanel />
        </div>
        <div className={tab === "bot" ? "block" : "hidden"}>
          <BotPanel />
        </div>
        <div className={tab === "slots" ? "block" : "hidden"}>
          <SlotsPanel />
        </div>
        <div className={tab === "leads" ? "block" : "hidden"}>
          <LeadsPanel />
        </div>
        <div className={tab === "form" ? "block" : "hidden"}><FormBuilder /></div>
        <div className={tab === "logins" ? "block" : "hidden"}><LoginJournal /></div>
      </div>
    </main>
  );
}

function Stats() {
  const slots = useStudio((state) => state.slots);
  const leads = useStudio((state) => state.leads);
  const open = slots.filter((slot) => !slot.leadId && !isPast(slot.date, slot.time)).length;
  const fresh = leads.filter((lead) => lead.status === "new").length;
  const items = [
    { k: "Свободных окон", v: String(open) },
    { k: "Новых заявок", v: String(fresh) },
    { k: "Всего анкет", v: String(leads.length) },
  ];
  return (
    <dl className="grid gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.k} className="rounded-2xl bg-surface px-4 py-4 shadow-ring">
          <dt className="text-sm text-muted">{item.k}</dt>
          <dd className="mt-1 font-display text-4xl leading-none tabular-nums">{item.v}</dd>
        </div>
      ))}
    </dl>
  );
}

function StudioPanel() {
  const profile = useStudio((state) => state.profile);
  const updateProfile = useStudio((state) => state.updateProfile);
  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-surface p-4">
      <div>
        <h2 className="font-display text-3xl leading-none">О студии</h2>
        <p className="mt-2 text-sm text-muted">
          Это читает клиент по кнопке «О студии». Черновик можно заменить на ваш текст про Vanta Studio.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Label text="Название">
          <input className="field field-line" value={profile.name} onChange={(event) => updateProfile({ name: event.target.value })} />
        </Label>
        <Label text="Короткая строка">
          <input
            className="field field-line"
            value={profile.tagline}
            onChange={(event) => updateProfile({ tagline: event.target.value })}
          />
        </Label>
        <Label text="Город">
          <input className="field field-line" value={profile.city} onChange={(event) => updateProfile({ city: event.target.value })} />
        </Label>
        <p className="text-sm text-muted md:col-span-2">Каждый час с 09:00 до 20:00 · встреча 40 минут · 20 минут на подготовку.</p>
        <div className="md:col-span-2">
          <Label text="Адрес для офлайна">
            <input
              className="field field-line"
              value={profile.address}
              onChange={(event) => updateProfile({ address: event.target.value })}
            />
          </Label>
        </div>
        <div className="md:col-span-2">
          <Label text="Текст «О студии»">
            <textarea
              className="field field-area"
              value={profile.about}
              onChange={(event) => updateProfile({ about: event.target.value })}
            />
          </Label>
        </div>
      </div>
    </section>
  );
}

function BotPanel() {
  const profile = useStudio((state) => state.profile);
  const updateProfile = useStudio((state) => state.updateProfile);
  const faqs = useStudio((state) => state.faqs);
  const addFaq = useStudio((state) => state.addFaq);
  const updateFaq = useStudio((state) => state.updateFaq);
  const removeFaq = useStudio((state) => state.removeFaq);
  return (
    <section className="flex flex-col gap-4">
      <div className="rounded-3xl bg-surface p-4">
        <h2 className="font-display text-3xl leading-none">Что говорит бот</h2>
        <div className="mt-4 grid gap-4">
          <Label text="Приветствие">
            <textarea
              className="field field-area"
              value={profile.welcome}
              onChange={(event) => updateProfile({ welcome: event.target.value })}
            />
          </Label>
          <Label text="Если бот не знает ответ">
            <textarea
              className="field field-area min-h-24"
              value={profile.fallback}
              onChange={(event) => updateProfile({ fallback: event.target.value })}
            />
          </Label>
        </div>
      </div>
      <div className="rounded-3xl bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-3xl leading-none">Вопросы и ответы</h2>
          <Button tone="quiet" onClick={addFaq}>
            <Plus className="size-4" />
            Вопрос
          </Button>
        </div>
        <div className="mt-4 flex flex-col gap-4">
          {faqs.length === 0 ? <p className="text-sm text-muted">Пока пусто. Добавьте хотя бы три частых вопроса.</p> : null}
          {faqs.map((faq) => (
            <div key={faq.id} className="rounded-2xl bg-canvas p-3">
              <Label text="Вопрос">
                <input className="field field-line" value={faq.q} onChange={(event) => updateFaq(faq.id, { q: event.target.value })} />
              </Label>
              <div className="mt-3">
                <Label text="Ответ">
                  <textarea
                    className="field field-area min-h-24"
                    value={faq.a}
                    onChange={(event) => updateFaq(faq.id, { a: event.target.value })}
                  />
                </Label>
              </div>
              <div className="mt-3">
                <Button tone="ghost" onClick={() => removeFaq(faq.id)} className="px-3">
                  <Trash2 className="size-4" />
                  Убрать
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SlotsPanel() {
  const slots = useStudio((state) => state.slots);
  const bookingUntil = useStudio((state) => state.bookingUntil);
  const updateBookingUntil = useStudio((state) => state.updateBookingUntil);
  const addSlot = useStudio((state) => state.addSlot);
  const addWorkWeek = useStudio((state) => state.addWorkWeek);
  const removeSlot = useStudio((state) => state.removeSlot);
  const tomorrow = new Date(`${todayInTashkent()}T12:00:00Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const [date, setDate] = useState(isoDateUTC(tomorrow));
  const [time, setTime] = useState("12:00");
  const [zoom, setZoom] = useState(true);
  const [offline, setOffline] = useState(true);
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const formats: MeetFormat[] = [];
    if (zoom) formats.push("zoom");
    if (offline) formats.push("offline");
    if (!date || !time) return setError("Нужны дата и время.");
    if (date > bookingUntil) return setError("Дата позже крайнего срока записи.");
    if (!/^(0[9]|1\d|20):00$/.test(time)) return setError("Начало встречи доступно каждый час с 09:00 до 20:00.");
    if (formats.length === 0) return setError("Отметьте Zoom, офлайн или оба.");
    addSlot(date, time, formats);
    setError("");
  }

  const ordered = [...slots].sort(compareWhen);

  return (
    <section className="flex flex-col gap-4">
      <div className="rounded-3xl bg-surface p-4">
        <h2 className="font-display text-3xl leading-none">Период записи</h2>
        <p className="mt-2 text-sm text-muted">Клиент сможет выбирать открытые даты не позже этой. Максимальный период — до конца следующего года.</p>
        <Label text="Запись до">
          <input
            type="date"
            className="field field-line mt-2"
            value={bookingUntil}
            min={todayInTashkent()}
            max={defaultBookingUntil()}
            onChange={(event) => updateBookingUntil(event.target.value)}
          />
        </Label>
      </div>
      <form onSubmit={submit} className="rounded-3xl bg-surface p-4">
        <h2 className="font-display text-3xl leading-none">Открыть окно</h2>
        <p className="mt-2 text-sm text-muted">Клиент увидит его, только если формат совпадает и окно ещё свободно.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Label text="Дата">
            <input type="date" min={todayInTashkent()} max={bookingUntil} className="field field-line" value={date} onChange={(event) => setDate(event.target.value)} />
          </Label>
          <Label text="Время">
            <input type="time" step={3600} min="09:00" max="20:00" className="field field-line" value={time} onChange={(event) => setTime(event.target.value)} />
          </Label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button tone={zoom ? "accent" : "quiet"} aria-pressed={zoom} onClick={() => setZoom((value) => !value)}>
            Zoom
          </Button>
          <Button tone={offline ? "accent" : "quiet"} aria-pressed={offline} onClick={() => setOffline((value) => !value)}>
            Офлайн
          </Button>
        </div>
        {error ? <p className="mt-3 text-sm text-accent">{error}</p> : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="submit">Добавить слот</Button>
          <Button tone="quiet" onClick={addWorkWeek}>
            Открыть 5 рабочих дней
          </Button>
        </div>
      </form>
      <div className="rounded-3xl bg-surface p-4">
        <h2 className="font-display text-3xl leading-none">Расписание</h2>
        {ordered.length === 0 ? <p className="mt-3 text-sm text-muted">Окон нет. Добавьте первое.</p> : null}
        <ul className="mt-2">
          {ordered.map((slot) => {
            const past = isPast(slot.date, slot.time);
            const taken = Boolean(slot.leadId);
            return (
              <li key={slot.id} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-b-0">
                <div className="min-w-0">
                  <p className="tabular-nums">{labelSlot(slot.date, slot.time)}</p>
                  <p className="text-sm text-muted">
                    {slot.formats.map((format) => (format === "zoom" ? "Zoom" : "Офлайн")).join(" · ")}
                    {taken ? " · занято" : " · свободно"}
                    {past ? " · прошло" : ""}
                  </p>
                </div>
                <Button tone="ghost" className="w-11 px-0" aria-label="Убрать слот" disabled={taken} onClick={() => removeSlot(slot.id)}>
                  <Trash2 className="size-4" />
                </Button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function LeadsPanel() {
  const leads = useStudio((state) => state.leads);
  const setStatus = useStudio((state) => state.setStatus);
  const [filter, setFilter] = useState<"all" | LeadStatus>("all");
  const [copied, setCopied] = useState("");
  const [plain, setPlain] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const visible = leads.filter((lead) => (filter === "all" ? true : lead.status === filter));

  async function copyAll() {
    const text = leadsPlain(leads);
    setPlain(text);
    try {
      await navigator.clipboard.writeText(text);
      setCopied("Скопировано");
    } catch {
      setCopied("Выделите текст ниже");
    }
  }

  async function change(id: string, status: LeadStatus, retryNotification = false) {
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/studio-leads", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, status, retryNotification }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Не удалось обновить заявку");
      const updateStatus = useStudio.getState().setStatus(id, status);
      if (!updateStatus.ok) throw new Error(updateStatus.reason);
      useStudio.setState((state) => ({ leads: state.leads.map((lead) => lead.id === id ? {
        ...lead,
        telegramNotified: Boolean(result.notificationSent),
        telegramNotificationError: result.notificationError ?? "",
      } : lead) }));
      if (status === "confirmed") setNotice(result.notificationSent
        ? "Заявка подтверждена, бот уведомил клиента."
        : `Заявка подтверждена, но уведомление не отправлено: ${result.notificationError ?? "ошибка Telegram"}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Не удалось обновить заявку");
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "Все"],
              ["new", "Новые"],
              ["confirmed", "Подтверждённые"],
              ["cancelled", "Отклонённые"],
            ] as const
          ).map(([id, label]) => (
            <Button key={id} tone={filter === id ? "accent" : "quiet"} onClick={() => setFilter(id)}>
              {label}
            </Button>
          ))}
        </div>
        <Button tone="line" onClick={() => void copyAll()}>
          {copied || "Скопировать"}
        </Button>
      </div>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      {notice ? <p role="status" className="text-sm text-muted">{notice}</p> : null}
      {plain ? (
        <textarea className="field field-area" readOnly value={plain} aria-label="Текст заявок" />
      ) : null}
      {visible.length === 0 ? (
        <div className="rounded-3xl bg-surface px-4 py-8">
          <h2 className="font-display text-3xl leading-none">Пока пусто</h2>
          <p className="mt-2 max-w-lg text-sm text-muted">
            Откройте вид клиента, запишитесь на окно и заполните анкету. Заявка появится здесь: компания,
            владелец, контакт и телефон.
          </p>
          <Link to="/" className={`${buttonStyles({ tone: "accent" })} mt-4`}>
            Открыть бота
          </Link>
        </div>
      ) : null}
      <ul className="flex flex-col gap-3">
        {visible.map((lead) => (
          <li key={lead.id} className="rounded-3xl bg-surface p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-3xl leading-none">{lead.company}</h2>
                <p className="mt-2 text-sm text-muted">{labelStamp(lead.createdAt)}</p>
              </div>
              <span className={lead.status === "new" ? "text-sm text-accent" : "text-sm text-muted"}>
                {STATUS_LABEL[lead.status]}
              </span>
            </div>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <Info k="Владелец" v={lead.owner} />
              <Info k="На встрече" v={lead.contactName} />
              <div>
                <dt className="text-muted">Телефон</dt>
                <dd>
                  <a className="underline decoration-line underline-offset-4" href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}>
                    {lead.phone}
                  </a>
                </dd>
              </div>
              <Info k="Формат" v={lead.format === "zoom" ? "Zoom" : "Офлайн"} />
              <Info k="Окно" v={lead.slotLabel} />
            </dl>
            {lead.note ? <p className="mt-3 text-sm">{lead.note}</p> : null}
            {lead.answers?.length ? <dl className="mt-3 grid gap-3 rounded-2xl bg-canvas p-3 text-sm">{lead.answers.map((answer) => <Info key={answer.fieldId} k={answer.label} v={Array.isArray(answer.value) ? answer.value.join(", ") : answer.value} />)}</dl> : null}
            {lead.telegramNotificationError ? <p className="mt-3 text-sm text-accent">Уведомление Telegram: {lead.telegramNotificationError}</p> : null}
            <div className="mt-4 flex flex-wrap gap-2">
              {lead.status !== "confirmed" ? (
                <Button onClick={() => change(lead.id, "confirmed")}>
                  <Check className="size-4" />
                  Подтвердить
                </Button>
              ) : !lead.telegramNotified ? (
                <Button onClick={() => change(lead.id, "confirmed", true)}>
                  Повторить уведомление
                </Button>
              ) : null}
              {lead.status !== "cancelled" ? (
                <Button tone="quiet" onClick={() => change(lead.id, "cancelled")}>
                  Отклонить
                </Button>
              ) : (
                <Button tone="quiet" onClick={() => change(lead.id, "new")}>
                  Вернуть в новые
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FormBuilder() {
  const fields = useStudio((state) => state.formFields);
  const add = useStudio((state) => state.addFormField);
  const update = useStudio((state) => state.updateFormField);
  const remove = useStudio((state) => state.removeFormField);
  return <section className="flex flex-col gap-4 rounded-3xl bg-surface p-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-3xl">Поля заявки</h2><p className="mt-2 text-sm text-muted">Изменения сохраняются автоматически. Ответы сохраняются внутри отправленной заявки, даже если вопрос удалить.</p></div><Button tone="quiet" onClick={add}><Plus className="size-4" />Добавить поле</Button></div>
    {fields.map((field) => <div key={field.id} className="grid gap-3 rounded-2xl bg-canvas p-3 md:grid-cols-2">
      <Label text="Вопрос"><input className="field field-line" value={field.label} maxLength={120} onChange={(e) => update(field.id, { label: e.target.value })} /></Label>
      <Label text="Тип ответа"><select className="field field-line" value={field.type} onChange={(e) => update(field.id, { type: e.target.value as LeadFormFieldType })}><option value="text">Короткий текст</option><option value="textarea">Развёрнутый ответ</option><option value="select">Выбор одного варианта</option><option value="multiselect">Выбор нескольких вариантов</option></select></Label>
      {(field.type === "select" || field.type === "multiselect") && <div className="md:col-span-2"><Label text="Варианты (каждый с новой строки)"><textarea className="field field-area min-h-20" value={field.options.join("\n")} onChange={(e) => update(field.id, { options: e.target.value.split("\n").map((v) => v.trim()).filter(Boolean).slice(0, 30) })} /></Label></div>}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={field.required} onChange={(e) => update(field.id, { required: e.target.checked })} />Обязательное поле</label>
      <Button tone="ghost" className="justify-self-end" onClick={() => remove(field.id)}><Trash2 className="size-4" />Удалить поле</Button>
    </div>)}
    {fields.length === 0 && <p className="text-sm text-muted">Поля не добавлены. Добавьте хотя бы одно, чтобы клиент описал проект.</p>}
  </section>;
}

type LoginEvent = { id: number; occurred_at: string; success: boolean; user_agent: string };
function LoginJournal() {
  const [events, setEvents] = useState<LoginEvent[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { fetch("/api/admin-logins").then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Не удалось загрузить журнал"); setEvents(data.events); }).catch((cause) => setError(cause instanceof Error ? cause.message : "Не удалось загрузить журнал")); }, []);
  return <section className="rounded-3xl bg-surface p-4"><h2 className="font-display text-3xl">Последние входы</h2><p className="mt-2 text-sm text-muted">До 500 событий. IP адреса не записываются и не показываются.</p>{error && <p className="mt-3 text-sm text-accent">{error}</p>}<ul className="mt-4">{events.map((event) => <li key={event.id} className="border-b border-line py-3"><p>{event.success ? "Успешный вход" : "Неудачный вход"} · {new Date(event.occurred_at).toLocaleString("ru-RU")}</p><p className="mt-1 break-all text-xs text-muted">{event.user_agent || "Устройство не определено"}</p></li>)}</ul>{!error && events.length === 0 && <p className="mt-3 text-sm text-muted">Записей пока нет.</p>}</section>;
}

function Info({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-muted">{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

function Label({ text, children }: { text: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2 text-sm text-muted">
      {text}
      {children}
    </label>
  );
}

