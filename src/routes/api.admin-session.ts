import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "node:crypto";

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
        const body = await request.json().catch(() => ({})) as { password?: unknown };
        const supplied = typeof body.password === "string" ? body.password : "";
        const a = Buffer.from(supplied);
        const b = Buffer.from(configuredPassword);
        if (a.length !== b.length || !timingSafeEqual(a, b)) {
          return Response.json({ error: "Неверный пароль" }, { status: 401 });
        }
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
