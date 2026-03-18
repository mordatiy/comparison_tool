import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import bcrypt from "bcryptjs"
import "dotenv/config"

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma  = new PrismaClient({ adapter })

async function main() {

  // ══════════════════════════════════════
  // USERS
  // ══════════════════════════════════════
  console.log("👤 Добавляем пользователей...")

  await prisma.user.upsert({
    where:  { email: "dmytro.kurhanskyi@scaleo.io" },
    update: { role: "superadmin" },
    create: { email: "dmytro.kurhanskyi@scaleo.io", name: "Dmytro Kurhanskyi", role: "superadmin" },
  })

  await prisma.user.upsert({
    where:  { email: "sc_tools_manager@scaleo.io" },
    update: { role: "manager", passwordHash: await bcrypt.hash("12345", 10) },
    create: { email: "sc_tools_manager@scaleo.io", name: "Tools Manager", role: "manager", passwordHash: await bcrypt.hash("12345", 10) },
  })

  await prisma.user.upsert({
    where:  { email: "sc_tools_viewer@scaleo.io" },
    update: { role: "viewer", passwordHash: await bcrypt.hash("00000", 10) },
    create: { email: "sc_tools_viewer@scaleo.io", name: "Tools Viewer", role: "viewer", passwordHash: await bcrypt.hash("00000", 10) },
  })

  // ══════════════════════════════════════
  // WORKSPACES
  // ══════════════════════════════════════
  console.log("🏢 Добавляем воркспейсы...")

  const workspaces = [
    { id: 1, name: "TheMoneyFactory",                          isSchedulerEnabled: true  },
    { id: 2, name: "Spinfinite",                               isSchedulerEnabled: true  },
    { id: 3, name: "SamuraiPartners",                          isSchedulerEnabled: true  },
    { id: 4, name: "mbAffiliates",                             isSchedulerEnabled: true  },
    { id: 5, name: "BlueChip",                                 isSchedulerEnabled: true  },
    { id: 6, name: "WIP-BrandBridge[OX_Tech]",                 isSchedulerEnabled: false },
    { id: 7, name: "WIP-SuperFlyPartnersBrandBridge[OX_Tech]", isSchedulerEnabled: false },
  ]

  for (const ws of workspaces) {
    await prisma.workspace.upsert({
      where:  { id: ws.id },
      update: { name: ws.name, isSchedulerEnabled: ws.isSchedulerEnabled },
      create: { id: ws.id, name: ws.name, isSchedulerEnabled: ws.isSchedulerEnabled },
    })
  }

  // Сбрасываем sequence чтобы следующий autoincrement начинался с 8
  await prisma.$executeRawUnsafe(
    `SELECT setval('"Workspace_id_seq"', (SELECT MAX(id) FROM "Workspace"))`
  )

  // ══════════════════════════════════════
  // BRANDS
  // ══════════════════════════════════════
  console.log("🎰 Добавляем бренды...")

  const brands = [
    // Workspace 1 — TheMoneyFactory
    { id: "1-1", name: "TheMoneyFactory", workspaceId: 1, clientSupportedTypes: ["reg","ftd","dep","wdr","bet","win","bon"], isSchedulerEnabled: true },

    // Workspace 2 — Spinfinite
    { id: "2-1", name: "Spinfinite",      workspaceId: 2, clientSupportedTypes: ["reg","ftd","dep","wdr","bet","win","bon"], isSchedulerEnabled: true },
    { id: "2-2", name: "Zonko",           workspaceId: 2, clientSupportedTypes: ["reg","ftd","dep","wdr","bet","win","bon"], isSchedulerEnabled: true },

    // Workspace 3 — SamuraiPartners
    { id: "3-1", name: "AllstarCasino",   workspaceId: 3, clientSupportedTypes: ["reg","ftd","dep","wdr","bet","win","bon"], isSchedulerEnabled: true },
    { id: "3-2", name: "LetsGoCasino",    workspaceId: 3, clientSupportedTypes: ["reg","ftd","dep","wdr","bet","win","bon"], isSchedulerEnabled: true },

    // Workspace 4 — mbAffiliates
    { id: "4-1", name: "WinSpirit",       workspaceId: 4, clientSupportedTypes: ["bet","win","bon"], isSchedulerEnabled: true },
    { id: "4-2", name: "LuckyHills",      workspaceId: 4, clientSupportedTypes: ["win","bet","bon"], isSchedulerEnabled: true },
    { id: "4-3", name: "Spinobon",        workspaceId: 4, clientSupportedTypes: ["bet","win","bon"], isSchedulerEnabled: true },

    // Workspace 5 — BlueChip
    { id: "5-1", name: "BlueChip",        workspaceId: 5, clientSupportedTypes: ["reg","ftd","dep","wdr","bet","win","bon"], isSchedulerEnabled: true },
    { id: "5-2", name: "Casongo Global",  workspaceId: 5, clientSupportedTypes: ["reg","ftd","dep","wdr","bet","win","bon"], isSchedulerEnabled: true },

    // Workspace 6 & 7 — WIP (бренды добавятся позже)
  ]

  for (const brand of brands) {
    await prisma.brand.upsert({
      where:  { id: brand.id },
      update: { name: brand.name, clientSupportedTypes: brand.clientSupportedTypes as any, isSchedulerEnabled: brand.isSchedulerEnabled },
      create: {
        id:                   brand.id,
        name:                 brand.name,
        workspaceId:          brand.workspaceId,
        clientSupportedTypes: brand.clientSupportedTypes as any,
        isSchedulerEnabled:   brand.isSchedulerEnabled,
      },
    })
  }

  console.log("✅ Готово!")
  console.log(`   Воркспейсов: ${workspaces.length}`)
  console.log(`   Брендов: ${brands.length}`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
