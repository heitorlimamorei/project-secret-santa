import { cookies } from "next/headers";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/cookies";
import { jsonOk } from "@/lib/auth/session";

export async function POST() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  return jsonOk({ ok: true });
}
