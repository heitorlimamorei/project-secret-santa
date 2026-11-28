import { describe, expect, it } from "vitest";
import { displayNameFromAuth, isOrganizerEmail } from "@/lib/domain/organizer";

describe("isOrganizerEmail", () => {
  const allowlist = ["heitor@example.com"];

  it("reconhece o organizador sem diferenciar maiúsculas", () => {
    expect(isOrganizerEmail("Heitor@example.com", allowlist)).toBe(true);
  });

  it("recusa outra conta e email ausente", () => {
    expect(isOrganizerEmail("ana@example.com", allowlist)).toBe(false);
    expect(isOrganizerEmail(null, allowlist)).toBe(false);
    expect(isOrganizerEmail("heitor@example.com", [])).toBe(false);
  });
});

describe("displayNameFromAuth", () => {
  it("prefere o nome da conta", () => {
    expect(displayNameFromAuth("  Ana  ", "ana@example.com")).toBe("Ana");
  });

  it("cai para o começo do email", () => {
    expect(displayNameFromAuth(null, "bia.souza@example.com")).toBe("bia.souza");
  });

  it("tem um nome genérico quando não há nada", () => {
    expect(displayNameFromAuth("  ", null)).toBe("Participante");
  });
});
