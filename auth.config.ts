c:\Users\sanja\OneDrive\Videos\Documents\tripwayz\.env.localimport type { NextAuthConfig } from "next-auth";

/** Shared options; real providers live in auth.ts */
export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  providers: [],
} satisfies NextAuthConfig;
