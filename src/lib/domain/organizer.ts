export function isOrganizerEmail(
  email: string | null | undefined,
  allowlist: readonly string[],
): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return allowlist.some((item) => item.trim().toLowerCase() === normalized);
}

export function displayNameFromAuth(
  name: string | null | undefined,
  email: string | null | undefined,
): string {
  const trimmed = name?.trim() ?? "";
  if (trimmed) return trimmed;
  const local = email?.split("@")[0]?.trim();
  if (local) return local;
  return "Participante";
}
