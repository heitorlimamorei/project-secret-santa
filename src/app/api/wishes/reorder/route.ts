import { NextRequest } from "next/server";
import { reorderBodySchema } from "@/lib/api/wish-body";
import { jsonError, jsonOk, requireAuth } from "@/lib/auth/session";
import { reorderWishes } from "@/lib/services/wishes";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    const body = reorderBodySchema.parse(await req.json());
    await reorderWishes(auth, body.ids);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
