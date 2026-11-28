import { describe, expect, it } from "vitest";
import { canReadWishlist } from "@/lib/domain/access";

describe("canReadWishlist", () => {
  it("deixa a própria pessoa ver a lista dela", () => {
    expect(canReadWishlist("ana", "ana", null)).toBe(true);
  });

  it("deixa quem tirou a pessoa ver a lista depois do sorteio", () => {
    expect(canReadWishlist("bia", "ana", "ana")).toBe(true);
  });

  it("esconde a lista de quem não foi tirado por essa pessoa", () => {
    expect(canReadWishlist("bia", "caio", "ana")).toBe(false);
    expect(canReadWishlist("bia", "caio", null)).toBe(false);
  });
});
