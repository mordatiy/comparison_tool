"use client"

import type { Role } from "@prisma/client"
import type { PlatformAdmin } from "@/db/queries/platforms"
import PlatformsTableAdmin from "./PlatformsTableAdmin"

type Props = {
  role:      Role
  platforms: PlatformAdmin[]
}

export default function PlatformsViewer({ role, platforms }: Props) {
  if (role === "superadmin") {
    return <PlatformsTableAdmin platforms={platforms} />
  }

  // manager и viewer — пока показываем admin версию, урежем позже
  return <PlatformsTableAdmin platforms={platforms} />
}
