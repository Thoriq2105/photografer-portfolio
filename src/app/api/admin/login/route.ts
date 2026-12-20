import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  hasAdminAuthEnv,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  if (!hasAdminAuthEnv()) {
    return NextResponse.json(
      {
        error:
          "ADMIN_EMAIL, ADMIN_PASSWORD, atau ADMIN_SESSION_SECRET belum dikonfigurasi di environment variables.",
      },
      { status: 503 }
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = (await request.json()) as { email?: string; password?: string };
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";

  if (
    email !== process.env.ADMIN_EMAIL!.trim().toLowerCase() ||
    password !== process.env.ADMIN_PASSWORD!
  ) {
    return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
  }

  const token = await createAdminSessionToken(email);
  const response = NextResponse.json({ ok: true, email });
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
