import { randomUUID } from "node:crypto";
import { DomainError } from "@/lib/domain/errors";
import { parseWishDraft, ranksForOrder, type WishDraft } from "@/lib/domain/wishes";
import { ApiError } from "@/lib/auth/session";
import { wishPhotoPrefix } from "@/lib/firebase/collections";
import { adminStorage } from "@/lib/firebase/admin";
import type { AuthUser } from "@/lib/types";
import {
  deleteWishRecord,
  listOwnedWishes,
  readOwnedWish,
  requireParticipant,
  saveWish,
  updateWishRanks,
} from "@/lib/services/records";

export type WishWrite = WishDraft & {
  photoPath?: string | null;
};

export async function createWish(actor: AuthUser, input: WishWrite) {
  await requireParticipant(actor.uid);
  const parsed = parseDomain(input);
  const photoPath = photoPathFor(actor.uid, parsed.photoUrl, input.photoPath);
  const existing = await listOwnedWishes(actor.uid);
  const rank = existing.reduce((max, wish) => Math.max(max, wish.rank), 0) + 1;
  const now = new Date().toISOString();

  await saveWish({
    id: randomUUID(),
    ownerId: actor.uid,
    description: parsed.description,
    link: parsed.link,
    photoUrl: parsed.photoUrl,
    photoPath,
    rank,
    createdAt: now,
  });
}

export async function updateWish(actor: AuthUser, wishId: string, input: WishWrite) {
  await requireParticipant(actor.uid);
  const current = await readOwnedWish(wishId, actor.uid);
  const parsed = parseDomain(input);
  const photoPath = photoPathFor(actor.uid, parsed.photoUrl, input.photoPath);

  if (current.photoPath && current.photoPath !== photoPath) {
    await deletePhoto(current.photoPath);
  }

  await saveWish({
    ...current,
    description: parsed.description,
    link: parsed.link,
    photoUrl: parsed.photoUrl,
    photoPath,
  });
}

export async function removeWish(actor: AuthUser, wishId: string) {
  await requireParticipant(actor.uid);
  const current = await readOwnedWish(wishId, actor.uid);
  await deleteWishRecord(wishId);
  if (current.photoPath) {
    await deletePhoto(current.photoPath);
  }
}

export async function reorderWishes(actor: AuthUser, orderedIds: string[]) {
  await requireParticipant(actor.uid);
  const existing = await listOwnedWishes(actor.uid);
  let ranks: { id: string; rank: number }[];
  try {
    ranks = ranksForOrder(
      orderedIds,
      existing.map((wish) => wish.id),
    );
  } catch (error) {
    if (error instanceof DomainError) throw new ApiError(400, error.message);
    throw error;
  }
  if (ranks.length === 0) return;
  await updateWishRanks(ranks);
}

function parseDomain(input: WishDraft) {
  try {
    return parseWishDraft(input);
  } catch (error) {
    if (error instanceof DomainError) throw new ApiError(400, error.message);
    throw error;
  }
}

function photoPathFor(uid: string, photoUrl: string | null, photoPath: string | null | undefined) {
  if (!photoUrl) return null;
  const path = photoPath?.trim() || null;
  if (!path) return null;
  const prefix = wishPhotoPrefix(uid);
  if (!path.startsWith(prefix) || path.includes("..")) {
    throw new ApiError(400, "Foto inválida.");
  }
  return path;
}

async function deletePhoto(path: string) {
  try {
    await adminStorage().bucket().file(path).delete({ ignoreNotFound: true });
  } catch (error) {
    console.error("Falha ao apagar foto", error);
  }
}
