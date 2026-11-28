import { NextRequest } from "next/server";
import { ApiError, jsonError, jsonOk, requireAuth } from "@/lib/auth/session";
import { requireParticipant } from "@/lib/services/records";
import { uploadWishPhoto } from "@/lib/services/uploads";

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAuth(req);
    await requireParticipant(auth.uid);
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      throw new ApiError(400, "Escolhe uma foto.");
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadWishPhoto({
      uid: auth.uid,
      fileName: file.name || "foto",
      contentType: file.type,
      buffer,
    });
    return jsonOk(uploaded, 201);
  } catch (error) {
    return jsonError(error);
  }
}
