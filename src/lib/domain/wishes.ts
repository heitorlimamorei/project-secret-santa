import { DomainError } from "@/lib/domain/errors";

const MAX_DESCRIPTION = 500;

export type WishDraft = {
  description: string;
  link?: string | null;
  photoUrl?: string | null;
};

export type ParsedWish = {
  description: string;
  link: string | null;
  photoUrl: string | null;
};

export function parseWishDraft(draft: WishDraft): ParsedWish {
  const description = draft.description.trim();
  if (!description) {
    throw new DomainError("Escreve uma descrição do presente.");
  }
  if (description.length > MAX_DESCRIPTION) {
    throw new DomainError("A descrição pode ter no máximo 500 caracteres.");
  }

  const link = blankToNull(draft.link);
  if (link && !/^https?:\/\//i.test(link)) {
    throw new DomainError("O link precisa começar com http:// ou https://.");
  }

  const photoUrl = blankToNull(draft.photoUrl);
  if (photoUrl && !/^https:\/\//i.test(photoUrl)) {
    throw new DomainError("A foto precisa ser um link https.");
  }

  return { description, link, photoUrl };
}

export function ranksForOrder(
  orderedIds: readonly string[],
  existingIds: readonly string[],
): { id: string; rank: number }[] {
  const seen = new Set<string>();
  for (const id of orderedIds) {
    if (seen.has(id)) {
      throw new DomainError("Tem desejo repetido na ordem.");
    }
    seen.add(id);
  }

  const existing = new Set(existingIds);
  for (const id of orderedIds) {
    if (!existing.has(id)) {
      throw new DomainError("Tem um desejo desconhecido na ordem.");
    }
  }

  if (orderedIds.length !== existingIds.length) {
    throw new DomainError("Inclui todos os desejos na nova ordem.");
  }

  return orderedIds.map((id, index) => ({ id, rank: index + 1 }));
}

function blankToNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed ? trimmed : null;
}
