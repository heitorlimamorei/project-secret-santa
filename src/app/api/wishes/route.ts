import { NextRequest } from "next/server";
import { wishBodySchema } from "@/lib/api/wish-body";
import { jsonError, jsonOk, requireAuth } from "@/lib/auth/session";
import { createWish } from "@/lib/services/wishes";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    const body = wishBodySchema.parse(await req.json());
    await createWish(auth, body);
    return jsonOk({ ok: true }, 201);
  } catch (error) {
    return jsonError(error);
  }
}
