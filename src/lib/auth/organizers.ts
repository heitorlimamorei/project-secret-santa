import { isOrganizerEmail } from "@/lib/domain/organizer";

const DEFAULT_ORGANIZER = "heitorlimamorei@gmail.com";

export function organizerAllowlist(): string[] {
  const raw = process.env.ORGANIZER_EMAILS ?? process.env.ORGANIZER_EMAIL ?? "";
  const fromEnv = raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return fromEnv.length ? fromEnv : [DEFAULT_ORGANIZER];
}

export function actorIsOrganizer(email: string | null | undefined) {
  return isOrganizerEmail(email, organizerAllowlist());
}
