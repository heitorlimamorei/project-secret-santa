import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/cookies";
import { jsonError, jsonOk, requireAuth } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    const header = req.headers.get("authorization");
    const token = header?.startsWith("Bearer ")
      ? header.slice("Bearer ".length).trim()
      : null;

    if (token) {
      const jar = await cookies();
      jar.set(SESSION_COOKIE, token, sessionCookieOptions());
    }

    return jsonOk({ uid: auth.uid });
  } catch (error) {
    return jsonError(error);
  }
}
