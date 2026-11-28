/** Coleções próprias, para não misturar com os dados do PoopTime no mesmo projeto. */
export const collections = {
  meta: "amigoOculto_meta",
  participants: "amigoOculto_participants",
  wishes: "amigoOculto_wishes",
  assignments: "amigoOculto_assignments",
} as const;

export const META_ID = "current";

export function wishPhotoPrefix(uid: string) {
  return `amigoOculto/${uid}/`;
}
