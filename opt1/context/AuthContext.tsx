"use client";

import { createContext, useContext, useMemo } from "react";
import { authClient } from "@/lib/auth-client";

export interface AuthUserSummary {
  id: string;
  email: string;
  name: string;
  company?: string | null;
  image?: string | null;
  createdAt?: string | Date;
}

interface AuthState {
  user: AuthUserSummary | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({
  user: null,
  loading: false,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data, isPending } = authClient.useSession();

  const value = useMemo<AuthState>(() => {
    const rawUser = data?.user as
      | (AuthUserSummary & { company?: string | null })
      | undefined;

    return {
      user: rawUser
        ? {
            id: rawUser.id,
            email: rawUser.email,
            name: rawUser.name,
            company: rawUser.company ?? null,
            image: rawUser.image ?? null,
            createdAt: rawUser.createdAt,
          }
        : null,
      loading: isPending,
      signOut: async () => {
        await authClient.signOut();
      },
    };
  }, [data, isPending]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
