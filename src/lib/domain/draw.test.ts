import { describe, expect, it } from "vitest";
import { drawAssignments } from "@/lib/domain/draw";

describe("drawAssignments", () => {
  it("recusa grupo com menos de duas pessoas", () => {
    expect(() => drawAssignments([])).toThrow(/pelo menos 2/);
    expect(() => drawAssignments(["ana"])).toThrow(/pelo menos 2/);
  });

  it("recusa participante repetido", () => {
    expect(() => drawAssignments(["ana", "ana"])).toThrow(/duplicado/i);
  });

  it("não altera a lista original", () => {
    const ids = ["ana", "bia", "caio"];
    drawAssignments(ids, () => 0);
    expect(ids).toEqual(["ana", "bia", "caio"]);
  });

  it("forma um ciclo em que ninguém tira a si mesmo", () => {
    const ids = ["ana", "bia", "caio", "davi"];
    const pairs = drawAssignments(ids, () => 0);

    expect(pairs).toEqual([
      { giverId: "bia", receiverId: "caio" },
      { giverId: "caio", receiverId: "davi" },
      { giverId: "davi", receiverId: "ana" },
      { giverId: "ana", receiverId: "bia" },
    ]);

    const givers = pairs.map((pair) => pair.giverId).sort();
    const receivers = pairs.map((pair) => pair.receiverId).sort();
    expect(givers).toEqual([...ids].sort());
    expect(receivers).toEqual([...ids].sort());
    for (const pair of pairs) {
      expect(pair.giverId).not.toBe(pair.receiverId);
    }
  });

  it("com duas pessoas, uma tira a outra", () => {
    expect(drawAssignments(["ana", "bia"], () => 0)).toEqual([
      { giverId: "bia", receiverId: "ana" },
      { giverId: "ana", receiverId: "bia" },
    ]);
  });

  it("repete o mesmo resultado quando o aleatório é o mesmo", () => {
    const ids = ["ana", "bia", "caio", "davi", "eva"];
    const random = sequence(0.1, 0.8, 0.3, 0.6, 0.2);
    const again = sequence(0.1, 0.8, 0.3, 0.6, 0.2);
    expect(drawAssignments(ids, random)).toEqual(drawAssignments(ids, again));
  });
});

function sequence(...values: number[]) {
  let index = 0;
  return () => {
    const value = values[index] ?? 0;
    index += 1;
    return value;
  };
}
