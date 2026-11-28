import { DomainError } from "@/lib/domain/errors";

export type AssignmentPair = {
  giverId: string;
  receiverId: string;
};

/**
 * Embaralha as pessoas e fecha um único ciclo: cada uma entrega para a próxima.
 * Com duas ou mais pessoas, ninguém cai em si mesma.
 */
export function drawAssignments(
  participantIds: readonly string[],
  random: () => number = Math.random,
): AssignmentPair[] {
  const seen = new Set<string>();
  for (const id of participantIds) {
    if (seen.has(id)) {
      throw new DomainError("Participante duplicado.");
    }
    seen.add(id);
  }

  if (participantIds.length < 2) {
    throw new DomainError("Precisa de pelo menos 2 participantes.");
  }

  const order = [...participantIds];
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const current = order[index]!;
    order[index] = order[swapIndex]!;
    order[swapIndex] = current;
  }

  return order.map((giverId, index) => ({
    giverId,
    receiverId: order[(index + 1) % order.length]!,
  }));
}
