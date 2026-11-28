"use client";

import { LoginScreen } from "@/components/auth/login-screen";
import { useAuth } from "@/components/providers/auth-provider";
import { RoomScreen } from "@/components/room/room-screen";

export function RoomApp() {
  const { user, ready } = useAuth();

  if (!ready) {
    return (
      <main className="grid min-h-full flex-1 place-items-center px-4">
        <p className="text-muted-foreground">Abrindo...</p>
      </main>
    );
  }

  if (!user) return <LoginScreen />;
  return <RoomScreen />;
}
