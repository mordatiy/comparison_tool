"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { Role } from "@prisma/client"
import UserMenu from "@/components/UserMenu"

type Props = {
  user: {
    name?:  string | null
    email?: string | null
    image?: string | null
    role:   Role
  }
}

const navLinks = [
  { href: "/dashboard",  label: "Dashboard"  },
  { href: "/analytics",  label: "Analytics"  },
  { href: "/sync",       label: "Sync"       },
  { href: "/platforms",  label: "Platforms"  },
  { href: "/api-settings", label: "API",      roles: ["superadmin", "manager"] as Role[] },
  { href: "/settings",   label: "Settings",  roles: ["superadmin", "manager"] as Role[] },
]

export default function Header({ user }: Props) {
  const pathname = usePathname()

  const links = navLinks.filter(
    (link) => !link.roles || link.roles.includes(user.role)
  )

  return (
    <header className="header">

      <div className="header-left">
        <span className="header-brand">Comparison Tool</span>

        <nav className="header-nav">
          {links.map((link) => {
            const active = pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={active ? "header-nav-link--active" : "header-nav-link"}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>
      </div>

      <UserMenu user={user} />

    </header>
  )
}
