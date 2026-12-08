import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";

export const { auth, handlers, signIn, signOut } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/admin/connexion",
  },
  providers: [
    Credentials({
      credentials: {
        email: {
          label: "Adresse e-mail",
          type: "email",
        },
        password: {
          label: "Mot de passe",
          type: "password",
        },
      },
      async authorize(credentials) {
        const email = credentials.email;
        const password = credentials.password;

        if (
          typeof email !== "string" ||
          typeof password !== "string" ||
          !email.trim() ||
          !password ||
          Buffer.byteLength(password, "utf8") > 72
        ) {
          return null;
        }

        const utilisateur = await prisma.user.findUnique({
          where: {
            email: email.trim().toLowerCase(),
          },
        });

        if (
          !utilisateur ||
          !(await bcrypt.compare(password, utilisateur.motDePasseHache))
        ) {
          return null;
        }

        return {
          id: utilisateur.id,
          email: utilisateur.email,
          name: "Administrateur",
        };
      },
    }),
  ],
});
