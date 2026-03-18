import { auth } from "@/auth"
import { redirect } from "next/navigation"
import Header from "@/components/Header"

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session) redirect("/login")

  return (
    <div className="app-layout">
      <Header user={session.user} />
      <main className="app-main">
        {children}
      </main>
    </div>
  )
}
