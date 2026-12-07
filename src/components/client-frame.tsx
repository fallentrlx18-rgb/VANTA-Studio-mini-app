import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Mark } from "@/components/mark";
import { buttonStyles } from "@/components/ui/button";

const STEPS = [
  {
    n: "01",
    t: "О студии",
    d: "Клиент читает текст, который вы правите в кабинете.",
  },
  {
    n: "02",
    t: "Вопросы",
    d: "Бот отвечает заготовками и не зовёт вас на каждое «а сколько стоит».",
  },
  {
    n: "03",
    t: "Запись",
    d: "Zoom или офлайн, свободное окно и анкета — слот сразу занят.",
  },
];

export function Aside() {
  return (
    <aside className="hidden min-h-0 flex-col justify-between gap-10 px-10 py-10 lg:flex">
      <div>
        <p className="text-xs font-medium tracking-widest text-muted">КАБИНЕТ СТУДИИ</p>
        <h2 className="mt-4 max-w-xl font-display text-4xl leading-none xl:text-5xl">
          Бот принимает вопросы и заявки, пока вы заняты.
        </h2>
        <ol className="mt-10 flex max-w-md flex-col gap-5">
          {STEPS.map((step) => (
            <li key={step.n} className="flex gap-4">
              <span className="font-display text-2xl leading-none text-accent">{step.n}</span>
              <div>
                <p className="font-medium">{step.t}</p>
                <p className="text-sm text-muted">{step.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <p className="max-w-md text-sm text-muted">
        Тексты, вопросы и окна меняются в админке. Кнопка «Заново» в чате перечитывает приветствие.
        Это тестовый контур: заявки живут в этом браузере.
      </p>
    </aside>
  );
}

export function TopBar({ action, title, subtitle = "бот на связи" }: { action: ReactNode; title: string; subtitle?: string }) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-4">
      <div className="flex min-w-0 items-center gap-3">
        <Mark className="size-9" />
        <div className="min-w-0">
          <h1 className="truncate font-display text-xl leading-none">{title}</h1>
          <p className="truncate text-sm text-muted">{subtitle}</p>
        </div>
      </div>
      {action}
    </header>
  );
}

export function ClientFrame({ children }: { children: ReactNode }) {
  return (
    <main className="client-frame">
      <Aside />
      <section className="flex h-dvh min-h-0 flex-col border-line lg:border-l">{children}</section>
    </main>
  );
}

export function AdminLink({ label = "Админка" }: { label?: string }) {
  return (
    <Link to="/admin" className={buttonStyles({ tone: "quiet" })}>
      {label}
    </Link>
  );
}
