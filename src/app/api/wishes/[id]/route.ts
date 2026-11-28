import { NextRequest } from "next/server";
import { wishBodySchema } from "@/lib/api/wish-body";
import { jsonError, jsonOk, requireAuth } from "@/lib/auth/session";
import { removeWish, updateWish } from "@/lib/services/wishes";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const auth = await requireAuth(req);
    const { id } = await context.params;
    const body = wishBodySchema.parse(await req.json());
    await updateWish(auth, id, body);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  try {
    const auth = await requireAuth(req);
    const { id } = await context.params;
    await removeWish(auth, id);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
