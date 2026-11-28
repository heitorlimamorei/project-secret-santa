import { clientAuth } from "@/lib/firebase/client";

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  const user = clientAuth().currentUser;
  if (user) {
    headers.set("Authorization", `Bearer ${await user.getIdToken()}`);
  }

  const isForm = typeof FormData !== "undefined" && init?.body instanceof FormData;
  if (!isForm && init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(path, { ...init, headers });
  const payload = (await response.json().catch(() => null)) as
    | (T & { error?: string })
    | { error?: string }
    | null;

  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && typeof payload.error === "string"
        ? payload.error
        : "Não consegui falar com o servidor.";
    throw new Error(message);
  }

  return payload as T;
}

export async function uploadPhoto(file: File): Promise<{ url: string; path: string }> {
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("A foto pode ter no máximo 5 MB.");
  }
  const body = new FormData();
  body.set("file", file);
  return api("/api/uploads", { method: "POST", body });
}
