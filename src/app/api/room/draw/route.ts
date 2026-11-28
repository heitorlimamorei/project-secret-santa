import { NextRequest } from "next/server";
import { jsonError, jsonOk, requireAuth } from "@/lib/auth/session";
import { runDraw } from "@/lib/services/records";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    await runDraw(auth);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
