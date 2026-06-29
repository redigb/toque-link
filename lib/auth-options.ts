import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { env, isGoogleAuthConfigured } from "./env";

export const authOptions: NextAuthOptions = {
  secret: env.sessionSecret,
  session: {
    strategy: "jwt",
  },
  providers: isGoogleAuthConfigured()
    ? [
        GoogleProvider({
          clientId: env.googleClientId!,
          clientSecret: env.googleClientSecret!,
        }),
      ]
    : [],
  pages: {
    signIn: "/login",
    error: "/login",
  },
};
