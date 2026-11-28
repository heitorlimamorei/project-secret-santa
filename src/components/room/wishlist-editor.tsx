"use client";

import { ArrowDown, ArrowUp, ExternalLink, Trash2 } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { api, uploadPhoto } from "@/lib/api/browser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { WishView } from "@/lib/types";

export function WishlistEditor({
  wishes,
  onChange,
}: {
  wishes: WishView[];
  onChange: () => Promise<void>;
}) {
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [pending, setPending] = useState(false);

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const photo = file ? await uploadPhoto(file) : null;
      await api("/api/wishes", {
        method: "POST",
        body: JSON.stringify({
          description,
          link: link.trim() || null,
          photoUrl: photo?.url ?? null,
          photoPath: photo?.path ?? null,
        }),
      });
      setDescription("");
      setLink("");
      setFile(null);
      setFormKey((value) => value + 1);
      await onChange();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não consegui salvar o desejo.");
    } finally {
      setPending(false);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= wishes.length) return;
    const next = [...wishes];
    const current = next[index]!;
    next[index] = next[target]!;
    next[target] = current;
    try {
      await api("/api/wishes/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: next.map((wish) => wish.id) }),
      });
      await onChange();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não consegui reordenar.");
    }
  }

  async function remove(id: string) {
    try {
      await api(`/api/wishes/${id}`, { method: "DELETE" });
      await onChange();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não consegui apagar.");
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-heading text-2xl">Sua lista</h2>
        <p className="text-sm text-muted-foreground">
          Quem te tirou vê isso. O primeiro da lista é o que você mais quer. Link e foto são
          opcionais.
        </p>
      </div>

      <form onSubmit={(event) => void onCreate(event)} className="space-y-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <Field label="Desejo" htmlFor="wish-description">
          <Textarea
            id="wish-description"
            required
            value={description}
            placeholder="Um livro, um vinho, um fim de semana sem reunião..."
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
        <Field label="Link" htmlFor="wish-link" optional>
          <Input
            id="wish-link"
            className="h-12 text-base"
            type="text"
            inputMode="url"
            autoComplete="off"
            placeholder="https://"
            value={link}
            onChange={(event) => setLink(event.target.value)}
          />
        </Field>
        <Field label="Foto" htmlFor="wish-photo" optional>
          <Input
            key={formKey}
            id="wish-photo"
            className="h-12 text-base"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
        </Field>
        <Button type="submit" className="h-12 w-full" disabled={pending}>
          {pending ? "Salvando..." : "Adicionar desejo"}
        </Button>
      </form>

      {wishes.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum desejo ainda.</p>
      ) : (
        <ol className="space-y-3">
          {wishes.map((wish, index) => (
            <li key={wish.id} className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
              <div className="flex gap-3">
                <span className="font-heading text-2xl text-primary">{wish.rank}</span>
                <div className="min-w-0 flex-1 space-y-2">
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
                    <img
                      src={wish.photoUrl}
                      alt=""
                      className="h-auto w-full max-h-64 rounded-lg object-cover"
                    />
                  ) : null}
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11"
                      disabled={index === 0}
                      onClick={() => void move(index, -1)}
                    >
                      <ArrowUp />
                      Subir
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11"
                      disabled={index === wishes.length - 1}
                      onClick={() => void move(index, 1)}
                    >
                      <ArrowDown />
                      Descer
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="h-11"
                      onClick={() => void remove(wish.id)}
                    >
                      <Trash2 />
                      Apagar
                    </Button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Field({
  label,
  htmlFor,
  optional = false,
  children,
}: {
  label: string;
  htmlFor: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>
        {label}
        {optional ? <span className="font-normal text-muted-foreground"> opcional</span> : null}
      </Label>
      {children}
    </div>
  );
}
