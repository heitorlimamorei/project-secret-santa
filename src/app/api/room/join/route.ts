import { NextRequest } from "next/server";
import { z } from "zod";
import { displayNameFromAuth } from "@/lib/domain/organizer";
import { ApiError, jsonError, jsonOk, requireAuth } from "@/lib/auth/session";
import { joinRoom } from "@/lib/services/records";

const joinSchema = z.object({
  displayName: z.string().max(80).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    const body = joinSchema.parse(await req.json().catch(() => ({})));
    const typed = body.displayName?.trim() ?? "";
    if (typed.length > 80) {
      throw new ApiError(400, "O nome pode ter no máximo 80 caracteres.");
    }
    const displayName = typed || displayNameFromAuth(auth.name, auth.email);
    await joinRoom(auth, displayName);
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
