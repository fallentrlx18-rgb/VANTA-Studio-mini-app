import { createHmac, timingSafeEqual } from "node:crypto";

export function telegramUserIdFromInitData(initData: string, botToken: string): string | null {
  if (!initData || initData.length > 8192) return null;
  const params = new URLSearchParams(initData);
  const suppliedHash = params.get("hash");
  const authDate = Number(params.get("auth_date"));
  if (!suppliedHash || !/^[a-f0-9]{64}$/i.test(suppliedHash) || !Number.isFinite(authDate)) return null;
  const now = Math.floor(Date.now() / 1000);
  if (authDate > now + 60 || now - authDate > 24 * 60 * 60) return null;
  const dataCheckString = [...params.entries()]
    .filter(([key]) => key !== "hash")
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
  const expected = createHmac("sha256", secret).update(dataCheckString).digest();
  const actual = Buffer.from(suppliedHash, "hex");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const user = JSON.parse(params.get("user") ?? "null") as { id?: unknown } | null;
    if (!user || (typeof user.id !== "number" && typeof user.id !== "string")) return null;
    const id = String(user.id);
    return /^\d{1,20}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export async function sendConfirmationMessage(botToken: string, chatId: string, text: string): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(8000),
    });
    const result = await response.json().catch(() => null) as { ok?: boolean; description?: string } | null;
    if (!response.ok || !result?.ok) return { ok: false, error: result?.description ?? `Telegram вернул HTTP ${response.status}` };
    return { ok: true };
  } catch {
    return { ok: false, error: "Не удалось связаться с Telegram. Можно повторить отправку из админки." };
  }
}
