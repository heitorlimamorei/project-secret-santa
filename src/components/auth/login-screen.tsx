"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { authErrorMessage, useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Mode = "entrar" | "criar";

export function LoginScreen() {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth();
  const [mode, setMode] = useState<Mode>("entrar");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      if (mode === "criar") {
        if (!name.trim()) {
          setError("Diz como quer aparecer no grupo.");
          return;
        }
        await signUpWithEmail(name, email, password);
      } else {
        await signInWithEmail(email, password);
      }
    } catch (caught) {
      setError(authErrorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  async function onGoogle() {
    setError(null);
    setPending(true);
    try {
      await signInWithGoogle();
    } catch (caught) {
      setError(authErrorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:max-w-5xl sm:justify-center sm:py-10">
      <div className="flex w-full flex-col gap-6 sm:grid sm:grid-cols-[1.1fr_0.9fr] sm:items-center sm:gap-10">
        <section className="space-y-3 sm:space-y-5">
          <p className="font-heading text-xs tracking-[0.22em] text-primary uppercase sm:text-sm">
            Um grupo só
          </p>
          <h1 className="font-heading text-4xl leading-[0.95] text-balance sm:text-6xl">
            Amigo Oculto
          </h1>
          <p className="max-w-md text-base text-muted-foreground sm:text-lg">
            Entra, monta tua lista e, quando o grupo fechar, descobre uma pessoa só: a tua.
          </p>
        </section>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="font-heading text-2xl">Entrar</CardTitle>
            <CardDescription>Google ou email e senha. A mesma conta em qualquer aparelho.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              type="button"
              variant="outline"
              className="h-12 w-full"
              disabled={pending}
              onClick={() => void onGoogle()}
            >
              <GoogleMark />
              Continuar com Google
            </Button>

            <div className="flex items-center gap-3 text-xs tracking-wide text-muted-foreground uppercase">
              <span className="h-px flex-1 bg-border" />
              ou
              <span className="h-px flex-1 bg-border" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant={mode === "entrar" ? "default" : "outline"}
                className="h-11"
                onClick={() => setMode("entrar")}
              >
                Já tenho conta
              </Button>
              <Button
                type="button"
                variant={mode === "criar" ? "default" : "outline"}
                className="h-11"
                onClick={() => setMode("criar")}
              >
                Criar conta
              </Button>
            </div>

            <form className="space-y-3" onSubmit={(event) => void onSubmit(event)}>
              {mode === "criar" ? (
                <Field label="Nome" htmlFor="name">
                  <Input
                    id="name"
                    className="h-12 text-base"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </Field>
              ) : null}
              <Field label="Email" htmlFor="email">
                <Input
                  id="email"
                  className="h-12 text-base"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </Field>
              <Field label="Senha" htmlFor="password">
                <Input
                  id="password"
                  className="h-12 text-base"
                  type="password"
                  autoComplete={mode === "criar" ? "new-password" : "current-password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </Field>
              {error ? <p className="text-sm text-destructive">{error}</p> : null}
              <Button type="submit" className="h-12 w-full" disabled={pending}>
                {pending ? "Entrando..." : mode === "criar" ? "Criar conta" : "Entrar"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
    </div>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 2.9 14.6 2 12 2 6.9 2 2.8 6.1 2.8 11.2S6.9 20.4 12 20.4c5.2 0 8.6-3.6 8.6-8.7 0-.6 0-1-.1-1.5H12z"
      />
    </svg>
  );
}
