import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { SESSION_COOKIE } from "@/lib/auth/cookies";
import { adminAuth } from "@/lib/firebase/admin";
import type { AuthUser } from "@/lib/types";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function extractBearer(req: NextRequest): string | null {
  const header = req.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  return token || null;
}

export async function requireAuth(req: NextRequest): Promise<AuthUser> {
  const token = extractBearer(req) || req.cookies.get(SESSION_COOKIE)?.value || null;
  if (!token) {
    throw new ApiError(401, "Entra na conta para continuar.");
  }

  try {
    const decoded = await adminAuth().verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: decoded.email ?? null,
      name: decoded.name ?? null,
      picture: decoded.picture ?? null,
    };
  } catch {
    throw new ApiError(401, "Sessão expirada. Entra de novo.");
  }
}

export function jsonOk<T>(data: T, status = 200) {
  return Response.json(data, { status });
}

export function jsonError(error: unknown) {
  if (error instanceof ApiError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof ZodError) {
    const first = error.issues[0]?.message;
    return Response.json(
      { error: first ?? "Dados inválidos.", details: error.flatten() },
      { status: 400 },
    );
  }
  console.error(error);
  return Response.json({ error: "Deu ruim no servidor. Tenta de novo." }, { status: 500 });
}
