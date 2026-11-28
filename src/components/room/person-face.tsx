import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function PersonFace({
  name,
  photoURL,
  large = false,
}: {
  name: string;
  photoURL: string | null;
  large?: boolean;
}) {
  const initial = name.trim().slice(0, 1).toUpperCase() || "?";
  return (
    <Avatar size={large ? "lg" : "default"} className={large ? "size-16 text-lg" : undefined}>
      {photoURL ? <AvatarImage src={photoURL} alt="" /> : null}
      <AvatarFallback>{initial}</AvatarFallback>
    </Avatar>
  );
}
