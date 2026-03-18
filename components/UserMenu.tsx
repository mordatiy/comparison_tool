"use client"

import { useState, useRef, useEffect } from "react"
import { signOut } from "next-auth/react"
import Image from "next/image"
import type { Role } from "@prisma/client"

type Props = {
  user: {
    name?:  string | null
    email?: string | null
    image?: string | null
    role:   Role
  }
}

const roleLabel: Record<Role, string> = {
  superadmin: "Admin",
  manager:    "Manager",
  viewer:     "Viewer",
}

const roleBadgeCls: Record<Role, string> = {
  superadmin: "badge badge--admin",
  manager:    "badge badge--manager",
  viewer:     "badge badge--viewer",
}

/** Инициалы из имени или email */
function getInitials(name?: string | null, email?: string | null): string {
  if (name) {
    const parts = name.trim().split(" ")
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
    return parts[0][0].toUpperCase()
  }
  if (email) return email[0].toUpperCase()
  return "?"
}

export default function UserMenu({ user }: Props) {
  const [open, setOpen]     = useState(false)
  const containerRef        = useRef<HTMLDivElement>(null)

  // Закрываем дропдаун при клике вне компонента
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const initials = getInitials(user.name, user.email)

  return (
    <div className="user-menu" ref={containerRef}>

      {/* Аватар — кнопка */}
      <button className="user-avatar" onClick={() => setOpen((v) => !v)}>
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name ?? "avatar"}
            width={32}
            height={32}
            className="user-avatar-img"
          />
        ) : (
          <span className="user-avatar-initials">{initials}</span>
        )}
      </button>

      {/* Дропдаун */}
      {open && (
        <div className="user-dropdown">
          <div className="user-dropdown-info">
            <span className="user-dropdown-name">{user.name ?? user.email}</span>
            <span className="user-dropdown-email">{user.email}</span>
            <span className={roleBadgeCls[user.role]}>{roleLabel[user.role]}</span>
          </div>
          <div className="user-dropdown-divider" />
          <button
            className="user-dropdown-logout"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            Logout
          </button>
        </div>
      )}

    </div>
  )
}
