import { i as __toESM } from "../_runtime.mjs";
import { K as require_jsx_runtime, q as require_react, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as buttonStyles, h as useStudioReady, i as WELCOME, l as labelDate, m as useStudio, n as Mark, o as compareWhen, p as phoneDigits, s as isPast, t as Button, u as labelSlot } from "./studio-store-TEqMlkkh.mjs";
import { a as RotateCcw, i as Send, s as MapPin, t as Video } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DRCTFBnz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STEPS = [
	{
		n: "01",
		t: "О студии",
		d: "Клиент читает текст, который вы правите в кабинете."
	},
	{
		n: "02",
		t: "Вопросы",
		d: "Бот отвечает заготовками и не зовёт вас на каждое «а сколько стоит»."
	},
	{
		n: "03",
		t: "Запись",
		d: "Zoom или офлайн, свободное окно и анкета — слот сразу занят."
	}
];
function Aside() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "hidden min-h-0 flex-col justify-between gap-10 px-10 py-10 lg:flex",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-widest text-muted",
				children: "КАБИНЕТ СТУДИИ"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-4 max-w-xl font-display text-4xl leading-none xl:text-5xl",
				children: "Бот принимает вопросы и заявки, пока вы заняты."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-10 flex max-w-md flex-col gap-5",
				children: STEPS.map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-display text-2xl leading-none text-accent",
						children: step.n
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: step.t
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: step.d
					})] })]
				}, step.n))
			})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "max-w-md text-sm text-muted",
			children: "Тексты, вопросы и окна меняются в админке. Кнопка «Заново» в чате перечитывает приветствие. Это тестовый контур: заявки живут в этом браузере."
		})]
	});
}
function TopBar({ action, title }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 items-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { className: "size-9" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "truncate font-display text-xl leading-none",
					children: title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "truncate text-sm text-muted",
					children: "бот на связи"
				})]
			})]
		}), action]
	});
}
function ClientFrame({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "client-frame",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Aside, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "flex h-dvh min-h-0 flex-col border-line lg:border-l",
			children
		})]
	});
}
function AdminLink() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/admin",
		className: buttonStyles({ tone: "quiet" }),
		children: "Админка"
	});
}
function welcomeMsg(text) {
	return {
		id: "welcome",
		role: "bot",
		text,
		kind: "none",
		live: false
	};
}
function ChatApp() {
	if (!useStudioReady()) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatBoot, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatLive, {});
}
function ChatBoot() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ClientFrame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminLink, {}),
		title: "Vanta Studio"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "max-w-xs rounded-3xl bg-surface px-4 py-3 whitespace-pre-wrap",
			children: WELCOME
		})
	})] });
}
function ChatLive() {
	const seq = (0, import_react.useRef)(0);
	const endRef = (0, import_react.useRef)(null);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [messages, setMessages] = (0, import_react.useState)(() => [welcomeMsg(useStudio.getState().profile.welcome)]);
	function nextId() {
		seq.current += 1;
		return `m${seq.current}`;
	}
	function append(...next) {
		setMessages((prev) => [...prev.map((msg) => msg.live ? {
			...msg,
			live: false
		} : msg), ...next]);
	}
	function userMsg(text) {
		return {
			id: nextId(),
			role: "me",
			text,
			kind: "none",
			live: false
		};
	}
	function botMsg(text, kind = "none", extra) {
		return {
			id: nextId(),
			role: "bot",
			text,
			kind,
			live: kind !== "none",
			...extra
		};
	}
	function restart() {
		setMessages([{
			...welcomeMsg(useStudio.getState().profile.welcome),
			id: nextId()
		}]);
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
	function chooseFormat(format) {
		const label = format === "zoom" ? "Zoom" : "Офлайн";
		if (freeSlots(format).length === 0) {
			append(userMsg(label), botMsg(format === "zoom" ? "На Zoom свободных окон нет. Можно выбрать офлайн или подождать, пока студия откроет время." : "Офлайн-окон нет. Можно выбрать Zoom или подождать новые слоты.", "format"));
			return;
		}
		const profile = useStudio.getState().profile;
		const where = format === "zoom" ? "Ссылку на Zoom пришлём после подтверждения." : profile.address;
		append(userMsg(label), botMsg(`Свободное время · ${label}. ${where}`, "slots", { format }));
	}
	function chooseSlot(slot, format) {
		if (slot.leadId || isPast(slot.date, slot.time)) return;
		append(userMsg(labelSlot(slot.date, slot.time)), botMsg("Чтобы удержать окно, заполните анкету. Без неё заявка не создаётся.", "form", {
			format,
			slotId: slot.id
		}));
	}
	function askFaq(faq) {
		append(userMsg(faq.q), botMsg(faq.a));
	}
	function onAccepted(lead) {
		const profile = useStudio.getState().profile;
		const where = lead.format === "zoom" ? "Формат: Zoom. Ссылку пришлём, когда заявка будет подтверждена." : `Формат: офлайн. ${profile.address}`;
		const text = `Заявка принята.\n${lead.company} · на встрече ${lead.contactName}.\n${lead.slotLabel}.\n${where}\nНомер для связи: ${lead.phone}.`;
		setMessages((prev) => [...prev.map((msg) => msg.live ? {
			...msg,
			live: false,
			done: true
		} : msg), {
			id: nextId(),
			role: "bot",
			text,
			kind: "none",
			live: false
		}]);
	}
	function onAsk(event) {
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
	(0, import_react.useEffect)(() => {
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		endRef.current?.scrollIntoView({
			behavior: reduce ? "auto" : "smooth",
			block: "end"
		});
	}, [messages]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ClientFrame, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
			title: name.trim() || "Vanta Studio",
			action: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					tone: "ghost",
					onClick: restart,
					className: "px-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-4" }), "Заново"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminLink, {})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-4",
			"aria-live": "polite",
			children: [messages.map((msg) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Message, {
				msg,
				onFormat: chooseFormat,
				onSlot: chooseSlot,
				onFaq: askFaq,
				onAccepted
			}, msg.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: endRef })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
			className: "shrink-0 border-t border-line px-4 py-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-3 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: "quiet",
						onClick: () => openAbout(),
						children: "О студии"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: "quiet",
						onClick: () => openFormat(),
						children: "Запись"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: "quiet",
						onClick: () => openFaq(),
						children: "Вопросы"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: onAsk,
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: draft,
					onChange: (event) => setDraft(event.target.value),
					className: "field field-line min-w-0 flex-1",
					placeholder: "Напишите вопрос",
					"aria-label": "Вопрос боту"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					tone: "accent",
					className: "w-11 px-0",
					"aria-label": "Отправить",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-4" })
				})]
			})]
		})
	] });
}
function Message({ msg, onFormat, onSlot, onFaq, onAccepted }) {
	const mine = msg.role === "me";
	const widget = msg.kind !== "none";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: mine ? "ml-auto w-fit max-w-xs rounded-3xl bg-accent px-4 py-3 text-accent-ink" : widget ? "w-full max-w-sm rounded-3xl bg-surface p-2 text-ink" : "w-fit max-w-xs rounded-3xl bg-surface px-4 py-3 text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: widget ? "px-2 pt-2 whitespace-pre-wrap break-words" : "whitespace-pre-wrap break-words",
				children: msg.text
			}),
			msg.kind === "about" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AboutCard, {}) : null,
			msg.kind === "faq" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FaqList, {
				live: msg.live,
				onAsk: onFaq
			}) : null,
			msg.kind === "format" && msg.live ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormatPicker, { onPick: onFormat }) : null,
			msg.kind === "slots" && msg.format ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlotPicker, {
				format: msg.format,
				live: msg.live,
				onPick: (slot) => onSlot(slot, msg.format)
			}) : null,
			msg.kind === "form" && msg.format && msg.slotId ? msg.live ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IntakeForm, {
				format: msg.format,
				slotId: msg.slotId,
				onAccepted
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "px-2 pt-2 text-sm text-muted",
				children: msg.done ? "Анкета отправлена" : "Анкета закрыта"
			}) : null
		]
	});
}
function AboutCard() {
	const profile = useStudio((state) => state.profile);
	const parts = profile.about.split(/\n+/).map((part) => part.trim()).filter(Boolean);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2 rounded-2xl bg-canvas px-3 py-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-2xl leading-none",
				children: profile.tagline
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-col gap-3 text-sm",
				children: parts.map((part, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: part }, index))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-3 flex flex-col gap-2 border-t border-line pt-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-muted",
						children: "Длительность"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: profile.duration })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-muted",
						children: "Город"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: profile.city })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-muted",
						children: "Офлайн"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: profile.address })] })
				]
			})
		]
	});
}
function FaqList({ live, onAsk }) {
	const faqs = useStudio((state) => state.faqs).filter((faq) => faq.q.trim() && faq.a.trim());
	if (!live) return null;
	if (faqs.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "px-2 pt-2 text-sm text-muted",
		children: "Вопросов пока нет — их добавляют в админке."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-2 flex flex-col gap-1",
		children: faqs.map((faq) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => onAsk(faq),
			className: "min-h-11 rounded-2xl bg-canvas px-3 py-2 text-left text-sm hover:bg-raised",
			children: faq.q
		}, faq.id))
	});
}
function FormatPicker({ onPick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-2 flex flex-col gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => onPick("zoom"),
			className: "min-h-11 rounded-2xl bg-canvas px-3 py-3 text-left hover:bg-raised",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-center gap-2 font-medium",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, { className: "size-4" }), "Zoom"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block text-sm text-muted",
				children: "Созвон, ссылку пришлём после подтверждения"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => onPick("offline"),
			className: "min-h-11 rounded-2xl bg-canvas px-3 py-3 text-left hover:bg-raised",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-center gap-2 font-medium",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-4" }), "Офлайн"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block text-sm text-muted",
				children: "Встреча по адресу студии"
			})]
		})]
	});
}
function SlotPicker({ format, live, onPick }) {
	const slots = useStudio((state) => state.slots);
	if (!live) return null;
	const visible = slots.filter((slot) => !slot.leadId && slot.formats.includes(format) && !isPast(slot.date, slot.time)).sort(compareWhen);
	if (visible.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "px-2 pt-2 text-sm text-muted",
		children: "Свободных окон не осталось."
	});
	const groups = /* @__PURE__ */ new Map();
	for (const slot of visible) {
		const list = groups.get(slot.date) ?? [];
		list.push(slot);
		groups.set(slot.date, list);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-2 flex flex-col gap-3",
		children: Array.from(groups.entries()).map(([date, items]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "px-2 pb-1 text-sm text-muted",
			children: labelDate(date)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-col gap-1",
			children: items.map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => onPick(slot),
				className: "h-11 rounded-2xl bg-canvas px-3 text-left text-sm tabular-nums hover:bg-raised",
				children: slot.time
			}, slot.id))
		})] }, date))
	});
}
function IntakeForm({ format, slotId, onAccepted }) {
	const book = useStudio((state) => state.book);
	const sent = (0, import_react.useRef)(false);
	const [company, setCompany] = (0, import_react.useState)("");
	const [owner, setOwner] = (0, import_react.useState)("");
	const [contactName, setContactName] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	function submit(event) {
		event.preventDefault();
		if (sent.current) return;
		if (company.trim().length < 2) return setError("Укажите компанию.");
		if (owner.trim().length < 2) return setError("Кто владелец или руководитель?");
		if (contactName.trim().length < 2) return setError("С кем будет разговор?");
		if (phoneDigits(phone).length < 10) return setError("Нужен номер: хотя бы 10 цифр.");
		const result = book({
			company: company.trim(),
			owner: owner.trim(),
			contactName: contactName.trim(),
			phone: phone.trim(),
			note: note.trim(),
			format,
			slotId
		});
		if (!result.ok) return setError(result.reason);
		sent.current = true;
		onAccepted(result.lead);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "mt-2 flex flex-col gap-3 rounded-2xl bg-canvas p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Компания",
				value: company,
				onChange: setCompany,
				placeholder: "Название",
				autoComplete: "organization"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Владелец",
				value: owner,
				onChange: setOwner,
				placeholder: "Кто принимает решения",
				autoComplete: "name"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "С кем разговор",
				value: contactName,
				onChange: setContactName,
				placeholder: "Кто будет на встрече",
				autoComplete: "name"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Телефон",
				value: phone,
				onChange: setPhone,
				placeholder: "+7 …",
				autoComplete: "tel",
				inputMode: "tel"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-2 text-sm text-muted",
				children: ["Комментарий", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: note,
					onChange: (event) => setNote(event.target.value),
					className: "field field-area min-h-20",
					placeholder: "Задача в двух словах, можно пустым"
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-accent",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				tone: "accent",
				children: "Отправить анкету"
			})
		]
	});
}
function Field({ label, value, onChange, placeholder, autoComplete, inputMode }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex flex-col gap-2 text-sm text-muted",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			value,
			onChange: (event) => onChange(event.target.value),
			className: "field field-line",
			placeholder,
			autoComplete,
			inputMode
		})]
	});
}
function freeSlots(format) {
	return useStudio.getState().slots.filter((slot) => !slot.leadId && slot.formats.includes(format) && !isPast(slot.date, slot.time)).sort(compareWhen);
}
function matchFaq(text, faqs) {
	const words = text.toLowerCase().replace(/[^a-zа-яё0-9\s]/gi, " ").split(/\s+/).filter((word) => word.length > 3);
	if (words.length === 0) return null;
	let best = null;
	let bestScore = 0;
	for (const faq of faqs) {
		if (!faq.q.trim() || !faq.a.trim()) continue;
		const hay = `${faq.q} ${faq.a}`.toLowerCase();
		let hits = 0;
		for (const word of words) if (hay.includes(word)) hits += 1;
		const score = hits / words.length;
		if (score > bestScore) {
			bestScore = score;
			best = faq;
		}
	}
	if (!best || bestScore < .34) return null;
	return best;
}
var SplitComponent = ChatApp;
//#endregion
export { SplitComponent as component };
