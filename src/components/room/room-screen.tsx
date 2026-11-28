"use client";

import { ExternalLink, LogOut } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api/browser";
import { useAuth } from "@/components/providers/auth-provider";
import { PersonFace } from "@/components/room/person-face";
import { WishlistEditor } from "@/components/room/wishlist-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { EventStatus, RoomView } from "@/lib/types";

export function RoomScreen() {
  const { user, signOutUser } = useAuth();
  const [room, setRoom] = useState<RoomView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [joining, setJoining] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [confirmDraw, setConfirmDraw] = useState(false);

  const load = useCallback(async () => {
    const next = await api<RoomView>("/api/room");
    setRoom(next);
    setError(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    api<RoomView>("/api/room")
      .then((next) => {
        if (cancelled) return;
        setRoom(next);
        setName(next.me.displayName);
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : "Não consegui abrir o grupo.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  async function join() {
    setJoining(true);
    try {
      await api("/api/room/join", {
        method: "POST",
        body: JSON.stringify({ displayName: name.trim() || undefined }),
      });
      await load();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Não consegui entrar no grupo.");
    } finally {
      setJoining(false);
    }
  }

  async function draw() {
    setDrawing(true);
    try {
      await api("/api/room/draw", { method: "POST" });
      setConfirmDraw(false);
      toast.success("Sorteio feito. Cada pessoa já pode ver quem tirou.");
      await load();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Não consegui sortear.");
    } finally {
      setDrawing(false);
    }
  }

  if (error && !room) {
    return (
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-4 px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <p>{error}</p>
        <Button type="button" className="h-12 w-full" onClick={() => void load()}>
          Tentar de novo
        </Button>
      </main>
    );
  }

  if (!room) {
    return (
      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <p className="text-muted-foreground">Abrindo o grupo...</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:gap-8 sm:py-8">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <p className="font-heading text-xs tracking-[0.18em] text-primary uppercase sm:text-sm">Amigo Oculto</p>
          <h1 className="font-heading text-3xl break-words sm:text-4xl">Olá, {room.me.displayName}</h1>
          <p className="text-sm text-muted-foreground sm:text-base">{statusCopy(room.event.status, room.me.joined)}</p>
        </div>
        <Button type="button" variant="ghost" className="h-11 shrink-0 px-3" onClick={() => void signOutUser()}>
          <LogOut />
          Sair
        </Button>
      </header>

      <section className="flex flex-wrap items-center gap-3">
        <Badge variant={room.event.status === "drawn" ? "default" : "secondary"}>
          {room.event.status === "drawn" ? "Sorteado" : "Aberto"}
        </Badge>
        <span className="text-sm text-muted-foreground">
          {room.event.participantCount}{" "}
          {room.event.participantCount === 1 ? "pessoa" : "pessoas"}
        </span>
      </section>

      {!room.me.joined && room.event.status === "open" ? (
        <section className="space-y-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
          <h2 className="font-heading text-2xl">Entrar no grupo</h2>
          <div className="space-y-1.5">
            <Label htmlFor="display-name">Seu nome</Label>
            <Input
              id="display-name"
              className="h-12 text-base"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <Button type="button" className="h-12 w-full" disabled={joining} onClick={() => void join()}>
            {joining ? "Entrando..." : "Entrar no amigo oculto"}
          </Button>
        </section>
      ) : null}

      {room.me.isOrganizer && room.event.status === "open" ? (
        <section className="space-y-3 rounded-xl bg-accent/60 p-4 ring-1 ring-foreground/10">
          <h2 className="font-heading text-2xl">Sortear</h2>
          <p className="text-sm text-muted-foreground">
            Roda uma vez, trava a entrada e grava no Firebase quem tirou quem. Na tela, cada pessoa
            vê só o próprio resultado.
          </p>
          {!room.me.joined ? (
            <p className="text-sm">Você ainda não entrou. Se sortear agora, fica de fora.</p>
          ) : null}
          {room.event.participantCount < 2 ? (
            <p className="text-sm">Falta gente. Precisa de pelo menos duas pessoas.</p>
          ) : confirmDraw ? (
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button type="button" className="h-12 w-full sm:w-auto" disabled={drawing} onClick={() => void draw()}>
                {drawing ? "Sorteando..." : "Confirmar sorteio"}
              </Button>
              <Button type="button" variant="outline" className="h-12 w-full sm:w-auto" onClick={() => setConfirmDraw(false)}>
                Cancelar
              </Button>
            </div>
          ) : (
            <Button type="button" className="h-12 w-full sm:w-auto" onClick={() => setConfirmDraw(true)}>
              Sortear agora
            </Button>
          )}
        </section>
      ) : null}

      {room.participants.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-heading text-2xl">Grupo</h2>
          <ul className="flex flex-wrap gap-3">
            {room.participants.map((person) => (
              <li key={person.uid} className="flex max-w-full items-center gap-2 rounded-full bg-card py-1 pr-3 pl-1 ring-1 ring-foreground/10">
                <PersonFace name={person.displayName} photoURL={person.photoURL} />
                <span className="max-w-40 truncate text-sm">{person.displayName}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {room.assignment ? (
        <section className="space-y-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
          <p className="text-sm tracking-wide text-primary uppercase">Você tirou</p>
          <div className="flex items-center gap-3">
            <PersonFace
              name={room.assignment.receiver.displayName}
              photoURL={room.assignment.receiver.photoURL}
              large
            />
            <h2 className="min-w-0 font-heading text-3xl break-words sm:text-4xl">{room.assignment.receiver.displayName}</h2>
          </div>
          <TheirList wishes={room.theirWishes ?? []} />
        </section>
      ) : null}

      {room.me.joined ? <WishlistEditor wishes={room.myWishes} onChange={load} /> : null}
    </main>
  );
}

function TheirList({ wishes }: { wishes: RoomView["myWishes"] }) {
  if (wishes.length === 0) {
    return <p className="text-sm text-muted-foreground">Essa pessoa ainda não escreveu nenhum desejo.</p>;
  }

  return (
    <ol className="space-y-3">
      {wishes.map((wish) => (
        <li key={wish.id} className="flex gap-3">
          <span className="font-heading text-2xl text-primary">{wish.rank}</span>
          <div className="min-w-0 space-y-2">
            <p className="whitespace-pre-wrap break-words">{wish.description}</p>
            {wish.link ? (
              <a
                href={wish.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline"
              >
                Abrir link
                <ExternalLink className="size-3.5" />
              </a>
            ) : null}
            {wish.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={wish.photoUrl} alt="" className="h-auto w-full max-h-64 rounded-lg object-cover" />
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

function statusCopy(status: EventStatus, joined: boolean): string {
  switch (status) {
    case "open":
      return joined
        ? "O sorteio ainda não rodou. Monta sua lista enquanto o grupo fecha."
        : "Entra no grupo para montar sua lista e participar do sorteio.";
    case "drawn":
      return joined
        ? "O sorteio já foi feito. Abaixo está só a pessoa que você tirou."
        : "O sorteio já fechou e não aceita gente nova.";
    default: {
      const neverStatus: never = status;
      return neverStatus;
    }
  }
}
