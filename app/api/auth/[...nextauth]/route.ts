import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { JWT } from "next-auth/jwt";

// Development-Modus prüfen
const isDevelopment = process.env.NODE_ENV === "development";

// VfL.ID OAuth Provider Configuration
const authOptions: NextAuthOptions = {
  providers: [
    {
      id: "vfl-id",
      name: "VfL.ID",
      type: "oauth",
      wellKnown: undefined,
      authorization: {
        url: process.env.VFL_AUTHORIZATION_URL || "https://vfl1848.unidy.de/oauth/authorize",
        params: {
          scope: "openid email profile",
          response_type: "code",
        },
      },
      token: {
        url: process.env.VFL_TOKEN_URL || "https://vfl1848.unidy.de/oauth/token",
      },
      userinfo: {
        url: process.env.VFL_USERINFO_URL || "https://vfl1848.unidy.de/oauth/userinfo",
      },
      clientId: process.env.VFL_CLIENT_ID!,
      clientSecret: process.env.VFL_CLIENT_SECRET!,
      profile(profile) {
        return {
          id: profile.sub,
          name: `${profile.given_name || ""} ${profile.family_name || ""}`.trim(),
          email: profile.email,
          firstName: profile.given_name,
          lastName: profile.family_name,
        };
      },
    },
    // Development Bypass - nur im Development-Modus verfügbar
    ...(isDevelopment ? [
      CredentialsProvider({
        id: "dev-login",
        name: "Development Login",
        credentials: {
          firstName: { label: "Vorname", type: "text", placeholder: "Max" },
          lastName: { label: "Nachname", type: "text", placeholder: "Mustermann" },
          email: { label: "Email", type: "email", placeholder: "max@example.com" },
        },
        async authorize(credentials) {
          // Im Development-Modus immer erfolgreich
          if (credentials?.firstName && credentials?.lastName) {
            return {
              id: "dev-user-" + Date.now(),
              name: `${credentials.firstName} ${credentials.lastName}`,
              email: credentials.email || "dev@vfl-bochum.de",
              firstName: credentials.firstName,
              lastName: credentials.lastName,
            };
          }
          return null;
        },
      })
    ] : []),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      // Speichere zusätzliche Nutzerdaten im JWT Token
      if (user) {
        token.id = user.id;
        token.firstName = (user as any).firstName;
        token.lastName = (user as any).lastName;
      }
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }) {
      // Füge Nutzerdaten zur Session hinzu
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).firstName = token.firstName;
        (session.user as any).lastName = token.lastName;
      }
      (session as any).accessToken = token.accessToken;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
