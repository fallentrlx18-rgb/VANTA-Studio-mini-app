import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getSql } from "@/lib/db";

const COOKIE = "vanta_admin_session";
const MAX_AGE = 60 * 60 * 12;

function signature(value: string) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured");
  return createHmac("sha256", secret).update(value).digest("hex");
}

function validSession(request: Request) {
  const raw = request.headers.get("cookie")?.split(";").map((item) => item.trim())
    .find((item) => item.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!raw) return false;
  const [expires, supplied] = raw.split(".");
  if (!expires || !supplied || Number(expires) < Date.now()) return false;
  const expected = signature(expires);
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const Route = createFileRoute("/api/admin-session")({
  server: {
    handlers: {
      GET: ({ request }) => Response.json({ authenticated: validSession(request) }),
      POST: async ({ request }) => {
        const configuredPassword = process.env.ADMIN_PASSWORD;
        if (!configuredPassword) return Response.json({ error: "Admin password is not configured" }, { status: 503 });
        const secret = process.env.ADMIN_SESSION_SECRET;
        if (!secret) return Response.json({ error: "Admin session is not configured" }, { status: 503 });
        const sql = await getSql();
        const ip = request.headers.get("cf-connecting-ip")?.trim() || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
        const ipHash = createHmac("sha256", secret).update(ip).digest("hex");
        const ua = (request.headers.get("user-agent") ?? "").slice(0, 200);
        const rows = await sql<{ attempts: number; locked_until: Date | string | null }>`
          insert into vanta_admin_login_attempts (ip_hash, attempts, window_started_at)
          values (${ipHash}, 0, now())
          on conflict (ip_hash) do update set
            attempts = case
              when vanta_admin_login_attempts.locked_until > now() then vanta_admin_login_attempts.attempts
              when vanta_admin_login_attempts.window_started_at < now() - interval '15 minutes' then 0
              else vanta_admin_login_attempts.attempts end,
            window_started_at = case
              when vanta_admin_login_attempts.locked_until > now() then vanta_admin_login_attempts.window_started_at
              when vanta_admin_login_attempts.window_started_at < now() - interval '15 minutes' then now()
              else vanta_admin_login_attempts.window_started_at end
          returning attempts, locked_until
        `;
        const lock = rows[0]?.locked_until;
        if (lock && new Date(lock).getTime() > Date.now()) {
          await sql`with logged as (insert into vanta_admin_login_events (success, user_agent) values (false, ${ua}) returning id) delete from vanta_admin_login_events where id not in (select id from vanta_admin_login_events order by occurred_at desc limit 500)`;
          return Response.json({ error: "Вход временно заблокирован после 3 попыток. Повторите через 15 минут." }, { status: 429 });
        }
        const body = await request.json().catch(() => ({})) as { password?: unknown };
        const supplied = typeof body.password === "string" ? body.password : "";
        const a = Buffer.from(supplied);
        const b = Buffer.from(configuredPassword);
        if (a.length !== b.length || !timingSafeEqual(a, b)) {
          const failures = await sql<{ attempts: number }>`
            update vanta_admin_login_attempts set attempts = attempts + 1,
              locked_until = case when attempts + 1 >= 3 then now() + interval '15 minutes' else null end
            where ip_hash = ${ipHash} returning attempts
          `;
          await sql`with logged as (insert into vanta_admin_login_events (success, user_agent) values (false, ${ua}) returning id) delete from vanta_admin_login_events where id not in (select id from vanta_admin_login_events order by occurred_at desc limit 500)`;
          const count = Number(failures[0]?.attempts ?? 1);
          const message = count >= 3
            ? "Три попытки использованы. Вход заблокирован на 15 минут."
            : `Неверный пароль. Осталось попыток: ${3 - count}.`;
          return Response.json({ error: message, attemptsRemaining: Math.max(0, 3 - count) }, { status: count >= 3 ? 429 : 401 });
        }
        await sql`delete from vanta_admin_login_attempts where ip_hash = ${ipHash}`;
        await sql`with logged as (insert into vanta_admin_login_events (success, user_agent) values (true, ${ua}) returning id) delete from vanta_admin_login_events where id not in (select id from vanta_admin_login_events order by occurred_at desc limit 500)`;
        const expires = String(Date.now() + MAX_AGE * 1000);
        const value = `${expires}.${signature(expires)}`;
        return Response.json({ authenticated: true }, {
          headers: { "set-cookie": `${COOKIE}=${value}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${MAX_AGE}` },
        });
      },
      DELETE: ({ request }) => {
        if (!validSession(request)) return Response.json({ error: "Unauthorized" }, { status: 401 });
        return Response.json({ authenticated: false }, {
          headers: { "set-cookie": `${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0` },
        });
      },
    },
  },
});
