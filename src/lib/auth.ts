import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "atelier_admin_session";
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 days

export function hasAdminAuthEnv(): boolean {
  return Boolean(
    process.env.ADMIN_EMAIL &&
      process.env.ADMIN_PASSWORD &&
      process.env.ADMIN_SESSION_SECRET &&
      process.env.ADMIN_SESSION_SECRET.length >= 16
  );
}

function getSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "fallback-dev-secret-change-in-production"
  );
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function createAdminSessionToken(email: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SEC;
  const payload = `${email}|${exp}`;
  const sig = await hmacSha256Hex(getSecret(), payload);
  return `${payload}|${sig}`;
}

export async function verifyAdminSessionToken(
  token: string | undefined | null
): Promise<{ email: string } | null> {
  if (!token) return null;
  const parts = token.split("|");
  if (parts.length !== 3) return null;

  const [email, expStr, sig] = parts;
  const exp = Number.parseInt(expStr, 10);
  if (!email || Number.isNaN(exp) || exp < Math.floor(Date.now() / 1000)) {
    return null;
  }

  const expectedSig = await hmacSha256Hex(getSecret(), `${email}|${expStr}`);
  if (sig.length !== expectedSig.length) return null;

  // Constant-time comparison
  let diff = 0;
  for (let i = 0; i < sig.length; i++) {
    diff |= sig.charCodeAt(i) ^ expectedSig.charCodeAt(i);
  }
  return diff === 0 ? { email } : null;
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
