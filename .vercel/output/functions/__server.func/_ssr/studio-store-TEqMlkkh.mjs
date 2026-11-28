import { i as __toESM } from "../_runtime.mjs";
import { K as require_jsx_runtime, q as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/studio-store-TEqMlkkh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Mark({ className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "0 0 36 36",
		className,
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				width: "36",
				height: "36",
				rx: "10",
				fill: "var(--color-ink)"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M10 26.5 L18 9.5 L26 26.5",
				fill: "none",
				stroke: "var(--color-canvas)",
				strokeWidth: "2.2",
				strokeLinejoin: "round",
				strokeLinecap: "round"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "26.5",
				cy: "10",
				r: "2",
				fill: "var(--color-accent)"
			})
		]
	});
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonStyles = cva("inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-200 disabled:pointer-events-none disabled:opacity-40", {
	variants: { tone: {
		accent: "bg-accent text-accent-ink hover:bg-ink hover:text-canvas",
		quiet: "bg-raised text-ink hover:bg-surface",
		ghost: "text-ink hover:bg-raised",
		line: "bg-canvas text-ink shadow-ring hover:bg-raised"
	} },
	defaultVariants: { tone: "accent" }
});
function Button({ className, tone, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: cn(buttonStyles({ tone }), className),
		...props
	});
}
var MONTHS = [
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
	"декабря"
];
var WEEKDAYS = [
	"вс",
	"пн",
	"вт",
	"ср",
	"чт",
	"пт",
	"сб"
];
function isoDate(d) {
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function parseISODate(iso) {
	const [y, m, d] = iso.split("-").map(Number);
	return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}
function labelDate(iso) {
	const d = parseISODate(iso);
	const month = MONTHS[d.getMonth()] ?? "";
	return `${WEEKDAYS[d.getDay()] ?? ""}, ${d.getDate()} ${month}`;
}
function labelSlot(iso, time) {
	return `${labelDate(iso)} · ${time}`;
}
function labelStamp(iso) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return iso;
	const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
	return `${labelDate(isoDate(d))} · ${time}`;
}
function isPast(date, time, now = /* @__PURE__ */ new Date()) {
	const [hh, mm] = time.split(":").map(Number);
	const d = parseISODate(date);
	d.setHours(hh ?? 0, mm ?? 0, 0, 0);
	return d.getTime() < now.getTime();
}
function compareWhen(a, b) {
	return `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);
}
function upcomingWorkSlots(days, times) {
	const out = [];
	const cursor = /* @__PURE__ */ new Date();
	cursor.setDate(cursor.getDate() + 1);
	cursor.setHours(0, 0, 0, 0);
	let guard = 0;
	let foundDays = 0;
	while (foundDays < days && guard < 48) {
		guard += 1;
		const day = cursor.getDay();
		if (day !== 0 && day !== 6) {
			foundDays += 1;
			for (const time of times) out.push({
				date: isoDate(cursor),
				time
			});
		}
		cursor.setDate(cursor.getDate() + 1);
	}
	return out;
}
function phoneDigits(value) {
	return value.replace(/\D/g, "");
}
var WELCOME = `Здравствуйте. Это Vanta Studio.

Я отвечаю на базовые вопросы и записываю на встречу — чтобы не занимать время команды, пока слот не выбран.

Можно прочитать о студии, спросить или сразу записаться.`;
var ABOUT = `Vanta Studio — первый серьёзный проект студии. Берём задачу с нуля: слушаем, предлагаем ход и доводим до результата.

Этот текст — рабочий черновик. Замените его в кабинете на настоящее описание: чем занимаетесь, для кого и как устроена работа.

Пока бот закрывает рутину. Рассказывает о студии, отвечает на частые вопросы и записывает на знакомство — в Zoom или офлайн.`;
var FALLBACK = `На это у меня нет заготовленного ответа. Выберите вопрос ниже или запишитесь на встречу — остальное лучше разобрать голосом.`;
var SEED_FAQS = [
	{
		id: "faq-work",
		q: "Чем занимается студия?",
		a: "Vanta Studio ведёт проект от первого разговора до результата. Точный список услуг лучше вписать своими словами в кабинете — сейчас здесь черновик."
	},
	{
		id: "faq-meet",
		q: "Как проходит первая встреча?",
		a: "Короткое знакомство: кто вы, какая задача, какие сроки. Анкету заполняете здесь, в боте, отдельную заявку на почту слать не нужно."
	},
	{
		id: "faq-format",
		q: "Zoom или офлайн?",
		a: "Оба формата. Офлайн — по адресу из кабинета. На Zoom ссылку пришлём после того, как студия подтвердит слот."
	},
	{
		id: "faq-length",
		q: "Сколько длится встреча?",
		a: "Обычно 40 минут. Если задача больше, на встрече договоримся о следующем шаге."
	},
	{
		id: "faq-pay",
		q: "Первая встреча платная?",
		a: "Знакомство — без оплаты. Условия работы обсуждаем уже по конкретной задаче."
	},
	{
		id: "faq-prep",
		q: "Что подготовить к разговору?",
		a: "Название компании, кто владелец, с кем именно будет разговор и номер для связи. Это и есть анкета перед слотом."
	}
];
var STATUS_LABEL = {
	new: "Новая",
	confirmed: "Подтверждена",
	cancelled: "Отклонена"
};
function seedSlots() {
	return upcomingWorkSlots(4, ["11:00", "15:00"]).map((slot) => ({
		id: `slot-${slot.date}-${slot.time}`,
		date: slot.date,
		time: slot.time,
		formats: ["zoom", "offline"],
		leadId: null
	}));
}
function seedProfile() {
	return {
		name: "Vanta Studio",
		tagline: "Студия, которая начинает с разговора",
		about: ABOUT,
		welcome: WELCOME,
		fallback: FALLBACK,
		city: "Город пока не указан",
		address: "Адрес офлайн-встречи задаётся в кабинете",
		duration: "40 минут"
	};
}
function fresh() {
	return {
		profile: seedProfile(),
		faqs: SEED_FAQS.map((faq) => ({ ...faq })),
		slots: seedSlots(),
		leads: []
	};
}
function uid() {
	return crypto.randomUUID();
}
var useStudio = create()(persist((set, get) => ({
	...fresh(),
	updateProfile: (patch) => set({ profile: {
		...get().profile,
		...patch
	} }),
	addFaq: () => set({ faqs: [...get().faqs, {
		id: uid(),
		q: "",
		a: ""
	}] }),
	updateFaq: (id, patch) => set({ faqs: get().faqs.map((faq) => faq.id === id ? {
		...faq,
		...patch
	} : faq) }),
	removeFaq: (id) => set({ faqs: get().faqs.filter((faq) => faq.id !== id) }),
	addSlot: (date, time, formats) => {
		if (!date || !time || formats.length === 0) return;
		const existing = get().slots.find((slot) => slot.date === date && slot.time === time);
		if (existing) {
			const merged = Array.from(/* @__PURE__ */ new Set([...existing.formats, ...formats]));
			set({ slots: get().slots.map((slot) => slot.id === existing.id ? {
				...slot,
				formats: merged
			} : slot) });
			return;
		}
		set({ slots: [...get().slots, {
			id: uid(),
			date,
			time,
			formats: [...formats],
			leadId: null
		}] });
	},
	addWorkWeek: () => {
		for (const slot of upcomingWorkSlots(5, ["11:00", "16:00"])) get().addSlot(slot.date, slot.time, ["zoom", "offline"]);
	},
	removeSlot: (id) => {
		const slot = get().slots.find((item) => item.id === id);
		if (!slot || slot.leadId) return;
		set({ slots: get().slots.filter((item) => item.id !== id) });
	},
	book: (draft) => {
		const slot = get().slots.find((item) => item.id === draft.slotId);
		if (!slot || slot.leadId) return {
			ok: false,
			reason: "Это окно уже заняли. Выберите другое."
		};
		if (!slot.formats.includes(draft.format)) return {
			ok: false,
			reason: "На это окно такой формат не открыт."
		};
		const lead = {
			id: uid(),
			createdAt: (/* @__PURE__ */ new Date()).toISOString(),
			company: draft.company,
			owner: draft.owner,
			contactName: draft.contactName,
			phone: draft.phone,
			note: draft.note,
			format: draft.format,
			slotId: slot.id,
			slotLabel: labelSlot(slot.date, slot.time),
			status: "new"
		};
		set({
			leads: [lead, ...get().leads],
			slots: get().slots.map((item) => item.id === slot.id ? {
				...item,
				leadId: lead.id
			} : item)
		});
		return {
			ok: true,
			lead
		};
	},
	setStatus: (id, status) => {
		const lead = get().leads.find((item) => item.id === id);
		if (!lead) return {
			ok: false,
			reason: "Заявка не найдена"
		};
		const slot = get().slots.find((item) => item.id === lead.slotId);
		if (status !== "cancelled" && slot?.leadId && slot.leadId !== lead.id) return {
			ok: false,
			reason: "Окно уже занято другой заявкой"
		};
		set({
			leads: get().leads.map((item) => item.id === id ? {
				...item,
				status
			} : item),
			slots: get().slots.map((item) => {
				if (item.id !== lead.slotId) return item;
				if (status === "cancelled") return {
					...item,
					leadId: null
				};
				return {
					...item,
					leadId: lead.id
				};
			})
		});
		return { ok: true };
	},
	reset: () => set(fresh())
}), {
	name: "vanta-studio-v1",
	skipHydration: true,
	version: 1,
	partialize: (state) => ({
		profile: state.profile,
		faqs: state.faqs,
		slots: state.slots,
		leads: state.leads
	}),
	merge: (persisted, current) => {
		const saved = persisted;
		if (!saved?.profile) return current;
		return {
			...current,
			profile: {
				...current.profile,
				...saved.profile
			},
			faqs: Array.isArray(saved.faqs) ? saved.faqs : current.faqs,
			slots: Array.isArray(saved.slots) ? saved.slots : current.slots,
			leads: Array.isArray(saved.leads) ? saved.leads : current.leads
		};
	}
}));
function useStudioReady() {
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let live = true;
		const finish = () => {
			if (live) setReady(true);
		};
		const onStorage = (event) => {
			if (event.key === "vanta-studio-v1") useStudio.persist.rehydrate();
		};
		window.addEventListener("storage", onStorage);
		try {
			const pending = useStudio.persist.rehydrate();
			if (pending && typeof pending.then === "function") pending.then(finish, finish);
			else finish();
		} catch {
			finish();
		}
		return () => {
			live = false;
			window.removeEventListener("storage", onStorage);
		};
	}, []);
	return ready;
}
function leadsPlain(leads) {
	if (leads.length === 0) return "Заявок нет.";
	return leads.map((lead) => [
		lead.company,
		`Владелец: ${lead.owner}`,
		`На встрече: ${lead.contactName}`,
		`Телефон: ${lead.phone}`,
		`${lead.format === "zoom" ? "Zoom" : "Офлайн"} · ${lead.slotLabel}`,
		`Статус: ${STATUS_LABEL[lead.status]}`,
		lead.note ? `Комментарий: ${lead.note}` : ""
	].filter(Boolean).join("\n")).join("\n\n");
}
//#endregion
export { buttonStyles as a, isoDate as c, labelStamp as d, leadsPlain as f, useStudioReady as h, WELCOME as i, labelDate as l, useStudio as m, Mark as n, compareWhen as o, phoneDigits as p, STATUS_LABEL as r, isPast as s, Button as t, labelSlot as u };
