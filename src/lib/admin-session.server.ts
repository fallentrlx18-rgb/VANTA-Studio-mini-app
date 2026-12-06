import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "vanta_admin_session";

function signature(value: string) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured");
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function isAdminRequest(request: Request): boolean {
  try {
    const raw = request.headers.get("cookie")?.split(";").map((item) => item.trim())
      .find((item) => item.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
    if (!raw) return false;
    const [expires, supplied] = raw.split(".");
    if (!expires || !supplied || !Number.isFinite(Number(expires)) || Number(expires) < Date.now()) return false;
    const expected = signature(expires);
    const a = Buffer.from(supplied);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

