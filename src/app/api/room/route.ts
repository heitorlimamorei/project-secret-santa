import { NextRequest } from "next/server";
import { jsonError, jsonOk, requireAuth } from "@/lib/auth/session";
import { getRoomView } from "@/lib/services/records";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    return jsonOk(await getRoomView(auth));
  } catch (error) {
    return jsonError(error);
  }
}
