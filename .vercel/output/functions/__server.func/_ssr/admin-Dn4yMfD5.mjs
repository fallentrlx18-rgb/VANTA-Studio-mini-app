import { i as __toESM } from "../_runtime.mjs";
import { K as require_jsx_runtime, q as require_react, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as buttonStyles, c as isoDate, d as labelStamp, f as leadsPlain, h as useStudioReady, m as useStudio, n as Mark, o as compareWhen, r as STATUS_LABEL, s as isPast, t as Button, u as labelSlot } from "./studio-store-TEqMlkkh.mjs";
import { c as Check, o as Plus, r as Trash2 } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-Dn4yMfD5.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TABS = [
	{
		id: "studio",
		label: "Студия"
	},
	{
		id: "bot",
		label: "Бот"
	},
	{
		id: "slots",
		label: "Время"
	},
	{
		id: "leads",
		label: "Заявки"
	}
];
function AdminApp() {
	if (!useStudioReady()) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminBoot, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminLive, {});
}
function AdminBoot() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-dvh bg-canvas px-5 py-8 text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-widest text-muted",
				children: "VANTA STUDIO"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-4xl leading-none",
				children: "Кабинет"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 max-w-xl text-muted",
				children: "Тексты бота, окна для встреч и входящие анкеты."
			})
		]
	});
}
function AdminLive() {
	const [tab, setTab] = (0, import_react.useState)("leads");
	const newCount = useStudio((state) => state.leads.filter((lead) => lead.status === "new").length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-dvh bg-canvas text-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex h-16 items-center justify-between gap-3 border-b border-line px-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mark, { className: "size-9" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "truncate font-display text-xl leading-none",
						children: "Кабинет"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "truncate text-sm text-muted",
						children: "Vanta Studio"
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: buttonStyles({ tone: "quiet" }),
				children: "Как клиент"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium tracking-widest text-muted",
						children: "VANTA STUDIO"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 font-display text-4xl leading-none",
						children: "Настройка бота"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-2xl text-sm text-muted",
						children: "Тестовый контур. Заявки и тексты хранятся в этом браузере. Живого Telegram ещё нет — сначала прогоните сценарий глазами клиента, потом подключим бота."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stats, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					role: "tablist",
					children: TABS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": tab === item.id,
						onClick: () => setTab(item.id),
						className: buttonStyles({ tone: tab === item.id ? "accent" : "quiet" }),
						children: [item.label, item.id === "leads" && newCount > 0 ? ` · ${newCount}` : ""]
					}, item.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: tab === "studio" ? "block" : "hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioPanel, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: tab === "bot" ? "block" : "hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotPanel, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: tab === "slots" ? "block" : "hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlotsPanel, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: tab === "leads" ? "block" : "hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeadsPanel, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResetBar, {})
			]
		})]
	});
}
function Stats() {
	const slots = useStudio((state) => state.slots);
	const leads = useStudio((state) => state.leads);
	const open = slots.filter((slot) => !slot.leadId && !isPast(slot.date, slot.time)).length;
	const fresh = leads.filter((lead) => lead.status === "new").length;
	const items = [
		{
			k: "Свободных окон",
			v: String(open)
		},
		{
			k: "Новых заявок",
			v: String(fresh)
		},
		{
			k: "Всего анкет",
			v: String(leads.length)
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
		className: "grid gap-3 sm:grid-cols-3",
		children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl bg-surface px-4 py-4 shadow-ring",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
				className: "text-sm text-muted",
				children: item.k
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
				className: "mt-1 font-display text-4xl leading-none tabular-nums",
				children: item.v
			})]
		}, item.k))
	});
}
function StudioPanel() {
	const profile = useStudio((state) => state.profile);
	const updateProfile = useStudio((state) => state.updateProfile);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-4 rounded-3xl bg-surface p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-3xl leading-none",
			children: "О студии"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Это читает клиент по кнопке «О студии». Черновик можно заменить на ваш текст про Vanta Studio."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 md:grid-cols-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					text: "Название",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field field-line",
						value: profile.name,
						onChange: (event) => updateProfile({ name: event.target.value })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					text: "Короткая строка",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field field-line",
						value: profile.tagline,
						onChange: (event) => updateProfile({ tagline: event.target.value })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					text: "Город",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field field-line",
						value: profile.city,
						onChange: (event) => updateProfile({ city: event.target.value })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					text: "Длительность встречи",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field field-line",
						value: profile.duration,
						onChange: (event) => updateProfile({ duration: event.target.value })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "md:col-span-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						text: "Адрес для офлайна",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field field-line",
							value: profile.address,
							onChange: (event) => updateProfile({ address: event.target.value })
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "md:col-span-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						text: "Текст «О студии»",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "field field-area",
							value: profile.about,
							onChange: (event) => updateProfile({ about: event.target.value })
						})
					})
				})
			]
		})]
	});
}
function BotPanel() {
	const profile = useStudio((state) => state.profile);
	const updateProfile = useStudio((state) => state.updateProfile);
	const faqs = useStudio((state) => state.faqs);
	const addFaq = useStudio((state) => state.addFaq);
	const updateFaq = useStudio((state) => state.updateFaq);
	const removeFaq = useStudio((state) => state.removeFaq);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl bg-surface p-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl leading-none",
				children: "Что говорит бот"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					text: "Приветствие",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "field field-area",
						value: profile.welcome,
						onChange: (event) => updateProfile({ welcome: event.target.value })
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					text: "Если бот не знает ответ",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "field field-area min-h-24",
						value: profile.fallback,
						onChange: (event) => updateProfile({ fallback: event.target.value })
					})
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl bg-surface p-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-3xl leading-none",
					children: "Вопросы и ответы"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					tone: "quiet",
					onClick: addFaq,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), "Вопрос"]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-col gap-4",
				children: [faqs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Пока пусто. Добавьте хотя бы три частых вопроса."
				}) : null, faqs.map((faq) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-canvas p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							text: "Вопрос",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "field field-line",
								value: faq.q,
								onChange: (event) => updateFaq(faq.id, { q: event.target.value })
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								text: "Ответ",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									className: "field field-area min-h-24",
									value: faq.a,
									onChange: (event) => updateFaq(faq.id, { a: event.target.value })
								})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								tone: "ghost",
								onClick: () => removeFaq(faq.id),
								className: "px-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" }), "Убрать"]
							})
						})
					]
				}, faq.id))]
			})]
		})]
	});
}
function SlotsPanel() {
	const slots = useStudio((state) => state.slots);
	const addSlot = useStudio((state) => state.addSlot);
	const addWorkWeek = useStudio((state) => state.addWorkWeek);
	const removeSlot = useStudio((state) => state.removeSlot);
	const tomorrow = /* @__PURE__ */ new Date();
	tomorrow.setDate(tomorrow.getDate() + 1);
	const [date, setDate] = (0, import_react.useState)(isoDate(tomorrow));
	const [time, setTime] = (0, import_react.useState)("12:00");
	const [zoom, setZoom] = (0, import_react.useState)(true);
	const [offline, setOffline] = (0, import_react.useState)(true);
	const [error, setError] = (0, import_react.useState)("");
	function submit(event) {
		event.preventDefault();
		const formats = [];
		if (zoom) formats.push("zoom");
		if (offline) formats.push("offline");
		if (!date || !time) return setError("Нужны дата и время.");
		if (formats.length === 0) return setError("Отметьте Zoom, офлайн или оба.");
		addSlot(date, time, formats);
		setError("");
	}
	const ordered = [...slots].sort(compareWhen);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "rounded-3xl bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-3xl leading-none",
					children: "Открыть окно"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Клиент увидит его, только если формат совпадает и окно ещё свободно."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid gap-4 md:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						text: "Дата",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "date",
							className: "field field-line",
							value: date,
							onChange: (event) => setDate(event.target.value)
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						text: "Время",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "time",
							className: "field field-line",
							value: time,
							onChange: (event) => setTime(event.target.value)
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: zoom ? "accent" : "quiet",
						"aria-pressed": zoom,
						onClick: () => setZoom((value) => !value),
						children: "Zoom"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: offline ? "accent" : "quiet",
						"aria-pressed": offline,
						onClick: () => setOffline((value) => !value),
						children: "Офлайн"
					})]
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-accent",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						children: "Добавить слот"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: "quiet",
						onClick: addWorkWeek,
						children: "Открыть 5 рабочих дней"
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-3xl leading-none",
					children: "Расписание"
				}),
				ordered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted",
					children: "Окон нет. Добавьте первое."
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2",
					children: ordered.map((slot) => {
						const past = isPast(slot.date, slot.time);
						const taken = Boolean(slot.leadId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-3 border-b border-line py-3 last:border-b-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "tabular-nums",
									children: labelSlot(slot.date, slot.time)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted",
									children: [
										slot.formats.map((format) => format === "zoom" ? "Zoom" : "Офлайн").join(" · "),
										taken ? " · занято" : " · свободно",
										past ? " · прошло" : ""
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								tone: "ghost",
								className: "w-11 px-0",
								"aria-label": "Убрать слот",
								disabled: taken,
								onClick: () => removeSlot(slot.id),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
							})]
						}, slot.id);
					})
				})
			]
		})]
	});
}
function LeadsPanel() {
	const leads = useStudio((state) => state.leads);
	const setStatus = useStudio((state) => state.setStatus);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [copied, setCopied] = (0, import_react.useState)("");
	const [plain, setPlain] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const visible = leads.filter((lead) => filter === "all" ? true : lead.status === filter);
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
	function change(id, status) {
		const result = setStatus(id, status);
		setError(result.ok ? "" : result.reason);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						["all", "Все"],
						["new", "Новые"],
						["confirmed", "Подтверждённые"],
						["cancelled", "Отклонённые"]
					].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						tone: filter === id ? "accent" : "quiet",
						onClick: () => setFilter(id),
						children: label
					}, id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					tone: "line",
					onClick: () => void copyAll(),
					children: copied || "Скопировать"
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-accent",
				children: error
			}) : null,
			plain ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				className: "field field-area",
				readOnly: true,
				value: plain,
				"aria-label": "Текст заявок"
			}) : null,
			visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl bg-surface px-4 py-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-3xl leading-none",
						children: "Пока пусто"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-lg text-sm text-muted",
						children: "Откройте вид клиента, запишитесь на окно и заполните анкету. Заявка появится здесь: компания, владелец, контакт и телефон."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: `${buttonStyles({ tone: "accent" })} mt-4`,
						children: "Открыть бота"
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-3",
				children: visible.map((lead) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-3xl bg-surface p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-3xl leading-none",
								children: lead.company
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted",
								children: labelStamp(lead.createdAt)
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: lead.status === "new" ? "text-sm text-accent" : "text-sm text-muted",
								children: STATUS_LABEL[lead.status]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "mt-4 grid gap-3 text-sm sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
									k: "Владелец",
									v: lead.owner
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
									k: "На встрече",
									v: lead.contactName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-muted",
									children: "Телефон"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "underline decoration-line underline-offset-4",
									href: `tel:${lead.phone.replace(/[^\d+]/g, "")}`,
									children: lead.phone
								}) })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
									k: "Формат",
									v: lead.format === "zoom" ? "Zoom" : "Офлайн"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
									k: "Окно",
									v: lead.slotLabel
								})
							]
						}),
						lead.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm",
							children: lead.note
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-2",
							children: [lead.status !== "confirmed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => change(lead.id, "confirmed"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }), "Подтвердить"]
							}) : null, lead.status !== "cancelled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								tone: "quiet",
								onClick: () => change(lead.id, "cancelled"),
								children: "Отклонить"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								tone: "quiet",
								onClick: () => change(lead.id, "new"),
								children: "Вернуть в новые"
							})]
						})
					]
				}, lead.id))
			})
		]
	});
}
function Info({ k, v }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
		className: "text-muted",
		children: k
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: v })] });
}
function Label({ text, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex flex-col gap-2 text-sm text-muted",
		children: [text, children]
	});
}
function ResetBar() {
	const reset = useStudio((state) => state.reset);
	const [arm, setArm] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap items-center gap-3 border-t border-line pt-4",
		children: arm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Сотрутся тексты, окна и заявки этого браузера."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				tone: "accent",
				onClick: () => {
					reset();
					setArm(false);
				},
				children: "Точно сбросить"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				tone: "ghost",
				onClick: () => setArm(false),
				children: "Не надо"
			})
		] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			tone: "ghost",
			onClick: () => setArm(true),
			children: "Сбросить кабинет к черновику"
		})
	});
}
var SplitComponent = AdminApp;
//#endregion
export { SplitComponent as component };
