export function canReadWishlist(
  viewerId: string,
  ownerId: string,
  receiverId: string | null,
): boolean {
  if (viewerId === ownerId) return true;
  return receiverId === ownerId;
}
