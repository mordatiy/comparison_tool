"use client"

import { useRouter } from "next/navigation"
import { ChevronDownIcon } from "@heroicons/react/20/solid"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { useState } from "react"
import type { WorkspaceNavItem } from "@/db/queries/platform"

type Props = {
  workspaces: WorkspaceNavItem[]
  currentId:  number
}

export default function PlatformNav({ workspaces, currentId }: Props) {
  const router  = useRouter()
  const [open, setOpen] = useState(false)
  const current = workspaces.find((w) => w.id === currentId)

  function onSelect(id: number) {
    setOpen(false)
    router.push(`/platform/${id}`)
  }

  return (
    <div className="filter-block">
      <span className="filter-label">Platform</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button className="filter-trigger">
            <span className="filter-trigger-value">{current?.name ?? "Select platform"}</span>
            <ChevronDownIcon className="filter-trigger-icon" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="filter-popover" align="start">
          <Command>
            <CommandInput placeholder="Search platform…" />
            <CommandList>
              <CommandEmpty>No platforms found.</CommandEmpty>
              <CommandGroup>
                {workspaces.map((w) => (
                  <CommandItem
                    key={w.id}
                    value={w.name}
                    onSelect={() => onSelect(w.id)}
                  >
                    <span className="text-xs text-muted mr-2">#{w.id}</span>
                    {w.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
