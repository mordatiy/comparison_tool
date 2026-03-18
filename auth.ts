import NextAuth from "next-auth"
import Google from "next-auth/providers/google"
import Credentials from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from "@/db/client"
import type { Role } from "@prisma/client"

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    // ── Google OAuth ──────────────────────────────────
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),

    // ── Email / Password ──────────────────────────────
    Credentials({
      credentials: {
        email:    { label: "Email",    type: "email"    },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email    = credentials?.email    as string
        const password = credentials?.password as string

        if (!email || !password) return null

        const user = await prisma.user.findUnique({ where: { email } })
        if (!user || !user.passwordHash)  return null

        const isValid = await bcrypt.compare(password, user.passwordHash)
        if (!isValid) return null

        return { id: user.id, email: user.email, name: user.name, role: user.role }
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 дней
  },

  callbacks: {
    // ── Проверка при входе ────────────────────────────
    async signIn({ user, account }) {
      const email = user.email
      if (!email) return false

      // Только @scaleo.io
      if (!email.endsWith("@scaleo.io")) return false

      // Google: автоматически создаём viewer если нет в БД
      if (account?.provider === "google") {
        const existing = await prisma.user.findUnique({ where: { email } })
        if (!existing) {
          await prisma.user.create({
            data: {
              email,
              name:  user.name  ?? null,
              image: user.image ?? null,
              role:  "viewer",
            },
          })
        }
      }

      return true
    },

    // ── Записываем роль и фото в JWT токен ───────────────────
    async jwt({ token, user }) {
      if (user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
        })
        token.id    = dbUser?.id
        token.role  = dbUser?.role
        token.image = user.image ?? dbUser?.image ?? null
      }
      return token
    },

    // ── Передаём роль и фото в сессию ────────────────────────
    async session({ session, token }) {
      session.user.id    = token.id    as string
      session.user.role  = token.role  as Role
      session.user.image = token.image as string | null
      return session
    },
  },

  pages: {
    signIn: "/login", // наша кастомная страница входа
  },
})
