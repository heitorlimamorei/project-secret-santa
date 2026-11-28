export type EventStatus = "open" | "drawn";

export type AuthUser = {
  uid: string;
  email: string | null;
  name: string | null;
  picture: string | null;
};

export type PublicParticipant = {
  uid: string;
  displayName: string;
  photoURL: string | null;
};

export type WishView = {
  id: string;
  description: string;
  link: string | null;
  photoUrl: string | null;
  rank: number;
};

export type RoomView = {
  me: {
    uid: string;
    email: string | null;
    displayName: string;
    photoURL: string | null;
    isOrganizer: boolean;
    joined: boolean;
  };
  event: {
    status: EventStatus;
    drawnAt: string | null;
    participantCount: number;
  };
  participants: PublicParticipant[];
  assignment: { receiver: PublicParticipant } | null;
  myWishes: WishView[];
  theirWishes: WishView[] | null;
};
