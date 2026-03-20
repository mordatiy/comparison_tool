"use client"

import { useState } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { ChevronDownIcon, CheckIcon } from "@heroicons/react/20/solid"
import type { PlatformAdmin } from "@/db/queries/platforms"

type Status = "active" | "inactive"

type Props = {
  platforms:        PlatformAdmin[]
  selected:         number[]
  onChange:         (ids: number[]) => void
  selectedStatuses: Status[]
  onStatusChange:   (statuses: Status[]) => void
}

const ALL_STATUSES: Status[] = ["active", "inactive"]

// ── Status Dropdown (no search) ─────────────────────────────────
function StatusFilter({ selected, onChange }: { selected: Status[]; onChange: (s: Status[]) => void }) {
  const [open, setOpen] = useState(false)

  function toggle(s: Status) {
    onChange(selected.includes(s) ? selected.filter((x) => x !== s) : [...selected, s])
  }

  const label = selected.length === 0 ? "All statuses" : selected.join(", ")

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="filter-trigger filter-trigger--sm">
          <span className="filter-trigger-value">{label}</span>
          <ChevronDownIcon className="filter-trigger-icon" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="filter-popover" align="start">
        <Command>
          <CommandList>
            <CommandGroup>
              {ALL_STATUSES.map((s) => {
                const checked = selected.includes(s)
                return (
                  <CommandItem key={s} value={s} onSelect={() => toggle(s)}>
                    <span className={`filter-check ${checked ? "filter-check--on" : ""}`}>
                      {checked && <CheckIcon className="filter-check-icon" />}
                    </span>
                    {s}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
          {selected.length > 0 && (
            <div className="filter-clear">
              <button onClick={() => onChange([])} className="filter-clear-btn">
                Clear selection
              </button>
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  )
}

// ── Main Filter Row ─────────────────────────────────────────────
export default function PlatformsFilter({ platforms, selected, onChange, selectedStatuses, onStatusChange }: Props) {
  const [open, setOpen] = useState(false)

  function toggle(id: number) {
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])
  }

  const label = selected.length === 0
    ? "All platforms"
    : platforms.filter((p) => selected.includes(p.id)).map((p) => p.name).join(", ")

  return (
    <div className="filter-row">

      {/* Platform multiselect with search */}
      <div className="filter-block">
        <span className="filter-label">Platform</span>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button className="filter-trigger">
              <span className="filter-trigger-value">{label}</span>
              <ChevronDownIcon className="filter-trigger-icon" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="filter-popover" align="start">
            <Command>
              <CommandInput placeholder="Search platform…" />
              <CommandList>
                <CommandEmpty>No platforms found.</CommandEmpty>
                <CommandGroup>
                  {platforms.map((platform) => {
                    const checked = selected.includes(platform.id)
                    return (
                      <CommandItem
                        key={platform.id}
                        value={platform.name}
                        onSelect={() => toggle(platform.id)}
                      >
                        <span className={`filter-check ${checked ? "filter-check--on" : ""}`}>
                          {checked && <CheckIcon className="filter-check-icon" />}
                        </span>
                        {platform.name}
                      </CommandItem>
                    )
                  })}
                </CommandGroup>
              </CommandList>
              {selected.length > 0 && (
                <div className="filter-clear">
                  <button onClick={() => { onChange([]); setOpen(false) }} className="filter-clear-btn">
                    Clear selection
                  </button>
                </div>
              )}
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* Status multiselect without search */}
      <div className="filter-block">
        <span className="filter-label">Status</span>
        <StatusFilter selected={selectedStatuses} onChange={onStatusChange} />
      </div>

    </div>
  )
}
