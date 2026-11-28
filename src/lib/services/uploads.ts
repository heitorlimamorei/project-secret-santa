import { randomUUID } from "node:crypto";
import { ApiError } from "@/lib/auth/session";
import { wishPhotoPrefix } from "@/lib/firebase/collections";
import { adminStorage } from "@/lib/firebase/admin";

const MAX_BYTES = 5 * 1024 * 1024;

const CONTENT_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const EXTENSION_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

export async function uploadWishPhoto(params: {
  uid: string;
  fileName: string;
  contentType: string;
  buffer: Buffer;
}): Promise<{ url: string; path: string }> {
  if (params.buffer.byteLength > MAX_BYTES) {
    throw new ApiError(400, "A foto pode ter no máximo 5 MB.");
  }

  const contentType = resolveContentType(params.fileName, params.contentType);
  if (!CONTENT_TYPES.has(contentType)) {
    throw new ApiError(400, "Usa uma foto JPG, PNG, WEBP ou GIF.");
  }

  const path = `${wishPhotoPrefix(params.uid)}${randomUUID()}-${safeFileName(params.fileName)}`;
  const bucket = adminStorage().bucket();
  const file = bucket.file(path);
  await file.save(params.buffer, {
    metadata: {
      contentType,
      cacheControl: "public, max-age=31536000, immutable",
    },
  });

  return {
    path,
    url: `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(path)}?alt=media`,
  };
}

function resolveContentType(fileName: string, contentType: string) {
  const normalized = contentType.trim().toLowerCase();
  if (CONTENT_TYPES.has(normalized)) return normalized;
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_TYPES[extension] ?? normalized;
}

function safeFileName(fileName: string) {
  const base = fileName.split(/[/\\]/).pop() ?? "foto";
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  return cleaned || "foto";
}
