import { describe, expect, it } from "vitest";
import { parseWishDraft, ranksForOrder } from "@/lib/domain/wishes";

describe("parseWishDraft", () => {
  it("guarda descrição, link e foto limpos", () => {
    expect(
      parseWishDraft({
        description: "  Livro de receitas  ",
        link: "  https://exemplo.com/livro  ",
        photoUrl: " https://storage.googleapis.com/foto.jpg ",
      }),
    ).toEqual({
      description: "Livro de receitas",
      link: "https://exemplo.com/livro",
      photoUrl: "https://storage.googleapis.com/foto.jpg",
    });
  });

  it("trata link e foto vazios como ausência", () => {
    expect(
      parseWishDraft({ description: "Meia", link: "   ", photoUrl: "" }),
    ).toEqual({
      description: "Meia",
      link: null,
      photoUrl: null,
    });
  });

  it("exige uma descrição", () => {
    expect(() => parseWishDraft({ description: "   " })).toThrow(/descri/i);
  });

  it("limita a descrição a 500 caracteres", () => {
    expect(() => parseWishDraft({ description: "a".repeat(501) })).toThrow(
      /500/,
    );
  });

  it("só aceita link http ou https", () => {
    expect(() =>
      parseWishDraft({ description: "Livro", link: "exemplo.com" }),
    ).toThrow(/http/);
  });

  it("só aceita foto em https", () => {
    expect(() =>
      parseWishDraft({
        description: "Livro",
        photoUrl: "http://inseguro/foto.jpg",
      }),
    ).toThrow(/https/);
  });
});

describe("ranksForOrder", () => {
  it("numera a preferência na ordem recebida, começando em 1", () => {
    expect(ranksForOrder(["c", "a", "b"], ["a", "b", "c"])).toEqual([
      { id: "c", rank: 1 },
      { id: "a", rank: 2 },
      { id: "b", rank: 3 },
    ]);
  });

  it("recusa lista incompleta, id desconhecido ou repetido", () => {
    expect(() => ranksForOrder(["a"], ["a", "b"])).toThrow(/todos/);
    expect(() => ranksForOrder(["a", "z"], ["a", "b"])).toThrow(/desconhecido/);
    expect(() => ranksForOrder(["a", "a"], ["a", "b"])).toThrow(/repetid/);
  });
});
