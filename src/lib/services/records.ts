import { canReadWishlist } from "@/lib/domain/access";
import { drawAssignments } from "@/lib/domain/draw";
import { DomainError } from "@/lib/domain/errors";
import { displayNameFromAuth } from "@/lib/domain/organizer";
import { actorIsOrganizer } from "@/lib/auth/organizers";
import { ApiError } from "@/lib/auth/session";
import { collections, META_ID } from "@/lib/firebase/collections";
import { adminDb } from "@/lib/firebase/admin";
import type {
  AuthUser,
  EventStatus,
  PublicParticipant,
  RoomView,
  WishView,
} from "@/lib/types";

type DocData = Record<string, unknown>;

type StoredParticipant = PublicParticipant & {
  email: string | null;
  joinedAt: string;
};

type StoredWish = WishView & {
  ownerId: string;
  photoPath: string | null;
  createdAt: string;
};

export async function getRoomView(actor: AuthUser): Promise<RoomView> {
  const [meta, participants, me, assignment] = await Promise.all([
    readMeta(),
    listParticipants(),
    readParticipant(actor.uid),
    readAssignment(actor.uid),
  ]);

  const receiver = assignment
    ? participants.find((person) => person.uid === assignment.receiverId) ?? null
    : null;

  const myWishes = me ? await listWishes(actor.uid) : [];
  const theirWishes =
    receiver && canReadWishlist(actor.uid, receiver.uid, receiver.uid)
      ? await listWishes(receiver.uid)
      : null;

  const displayName = me?.displayName ?? displayNameFromAuth(actor.name, actor.email);

  return {
    me: {
      uid: actor.uid,
      email: actor.email,
      displayName,
      photoURL: me?.photoURL ?? actor.picture,
      isOrganizer: actorIsOrganizer(actor.email),
      joined: Boolean(me),
    },
    event: {
      status: meta.status,
      drawnAt: meta.drawnAt,
      participantCount: participants.length,
    },
    participants,
    assignment: receiver ? { receiver } : null,
    myWishes: myWishes.map(toWishView),
    theirWishes: theirWishes ? theirWishes.map(toWishView) : null,
  };
}

export async function joinRoom(actor: AuthUser, displayName: string) {
  const existing = await readParticipant(actor.uid);
  if (existing) {
    if (displayName !== existing.displayName) {
      await adminDb().collection(collections.participants).doc(actor.uid).update({
        displayName,
        photoURL: actor.picture ?? existing.photoURL,
      });
    }
    return;
  }

  const meta = await readMeta();
  if (meta.status === "drawn") {
    throw new ApiError(409, "O sorteio já fechou. Não dá mais para entrar.");
  }

  const participant: StoredParticipant = {
    uid: actor.uid,
    email: actor.email,
    displayName,
    photoURL: actor.picture,
    joinedAt: new Date().toISOString(),
  };
  await adminDb().collection(collections.participants).doc(actor.uid).set(participant);
}

export async function runDraw(actor: AuthUser) {
  if (!actorIsOrganizer(actor.email)) {
    throw new ApiError(403, "Só quem organiza pode sortear.");
  }

  const db = adminDb();
  try {
    await db.runTransaction(async (tx) => {
      const metaRef = db.collection(collections.meta).doc(META_ID);
      const metaSnap = await tx.get(metaRef);
      const status = readStatus(metaSnap.exists ? metaSnap.get("status") : "open");
      if (status === "drawn") {
        throw new ApiError(409, "O sorteio já foi feito.");
      }

      const peopleSnap = await tx.get(db.collection(collections.participants));
      const ids = peopleSnap.docs.map((doc) => doc.id);
      const pairs = drawAssignments(ids);
      const now = new Date().toISOString();

      for (const pair of pairs) {
        tx.set(db.collection(collections.assignments).doc(pair.giverId), {
          giverId: pair.giverId,
          receiverId: pair.receiverId,
          createdAt: now,
        });
      }
      tx.set(metaRef, { status: "drawn", drawnAt: now });
    });
  } catch (error) {
    if (error instanceof DomainError) {
      throw new ApiError(400, error.message);
    }
    throw error;
  }
}

export async function requireParticipant(uid: string): Promise<StoredParticipant> {
  const participant = await readParticipant(uid);
  if (!participant) {
    throw new ApiError(403, "Entra no grupo antes de mexer na lista.");
  }
  return participant;
}

export async function listOwnedWishes(ownerId: string): Promise<StoredWish[]> {
  return listWishes(ownerId);
}

export async function readOwnedWish(wishId: string, ownerId: string): Promise<StoredWish> {
  const snap = await adminDb().collection(collections.wishes).doc(wishId).get();
  if (!snap.exists) {
    throw new ApiError(404, "Desejo não encontrado.");
  }
  const wish = wishFromDoc(snap.id, snap.data() as DocData);
  if (wish.ownerId !== ownerId) {
    throw new ApiError(403, "Esse desejo é de outra pessoa.");
  }
  return wish;
}

export async function saveWish(wish: StoredWish) {
  await adminDb().collection(collections.wishes).doc(wish.id).set(wish);
}

export async function deleteWishRecord(wishId: string) {
  await adminDb().collection(collections.wishes).doc(wishId).delete();
}

export async function updateWishRanks(updates: { id: string; rank: number }[]) {
  const batch = adminDb().batch();
  for (const update of updates) {
    batch.update(adminDb().collection(collections.wishes).doc(update.id), {
      rank: update.rank,
    });
  }
  await batch.commit();
}

async function readMeta(): Promise<{ status: EventStatus; drawnAt: string | null }> {
  const snap = await adminDb().collection(collections.meta).doc(META_ID).get();
  if (!snap.exists) return { status: "open", drawnAt: null };
  const data = snap.data() as DocData;
  return {
    status: readStatus(data.status),
    drawnAt: typeof data.drawnAt === "string" ? data.drawnAt : null,
  };
}

async function listParticipants(): Promise<StoredParticipant[]> {
  const snap = await adminDb().collection(collections.participants).get();
  return snap.docs
    .map((doc) => participantFromDoc(doc.id, doc.data() as DocData))
    .sort((a, b) => a.displayName.localeCompare(b.displayName, "pt"));
}

async function readParticipant(uid: string): Promise<StoredParticipant | null> {
  const snap = await adminDb().collection(collections.participants).doc(uid).get();
  if (!snap.exists) return null;
  return participantFromDoc(snap.id, snap.data() as DocData);
}

async function readAssignment(giverId: string): Promise<{ receiverId: string } | null> {
  const snap = await adminDb().collection(collections.assignments).doc(giverId).get();
  if (!snap.exists) return null;
  const receiverId = snap.get("receiverId");
  return typeof receiverId === "string" ? { receiverId } : null;
}

async function listWishes(ownerId: string): Promise<StoredWish[]> {
  const snap = await adminDb()
    .collection(collections.wishes)
    .where("ownerId", "==", ownerId)
    .get();
  return snap.docs
    .map((doc) => wishFromDoc(doc.id, doc.data() as DocData))
    .sort((a, b) => a.rank - b.rank || a.createdAt.localeCompare(b.createdAt));
}

function participantFromDoc(uid: string, data: DocData): StoredParticipant {
  return {
    uid,
    email: typeof data.email === "string" ? data.email : null,
    displayName:
      typeof data.displayName === "string" && data.displayName.trim()
        ? data.displayName
        : "Participante",
    photoURL: typeof data.photoURL === "string" ? data.photoURL : null,
    joinedAt: typeof data.joinedAt === "string" ? data.joinedAt : "",
  };
}

function wishFromDoc(id: string, data: DocData): StoredWish {
  return {
    id,
    ownerId: typeof data.ownerId === "string" ? data.ownerId : "",
    description: typeof data.description === "string" ? data.description : "",
    link: typeof data.link === "string" ? data.link : null,
    photoUrl: typeof data.photoUrl === "string" ? data.photoUrl : null,
    photoPath: typeof data.photoPath === "string" ? data.photoPath : null,
    rank: typeof data.rank === "number" ? data.rank : 0,
    createdAt: typeof data.createdAt === "string" ? data.createdAt : "",
  };
}

function toWishView(wish: StoredWish): WishView {
  return {
    id: wish.id,
    description: wish.description,
    link: wish.link,
    photoUrl: wish.photoUrl,
    rank: wish.rank,
  };
}

function readStatus(value: unknown): EventStatus {
  switch (value) {
    case "drawn":
      return "drawn";
    case "open":
    case undefined:
      return "open";
    default:
      return "open";
  }
}
