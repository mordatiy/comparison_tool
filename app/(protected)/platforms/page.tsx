import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { getPlatformsForRole } from "@/db/queries/platforms"
import PlatformsViewer from "./_components/PlatformsViewer"

export default async function PlatformsPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const platforms = await getPlatformsForRole(session.user.role)

  return (
    <>
      <h1 className="page-title">Platforms</h1>
      <div className="page">
        <PlatformsViewer role={session.user.role} platforms={platforms} />
      </div>
    </>
  )
}
