"use client"

import { useState } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ChevronDownIcon, CheckIcon } from "@heroicons/react/20/solid"
import s from "../api-settings.module.css"

// ── Types ─────────────────────────────────────────────────────────────────────

type Workspace = {
  id:              number
  name:            string
  scaleoWorkspace: string | null
  scaleoAuthToken: string | null
}

type Props = {
  workspaces: Workspace[]
}

// ── API endpoints ──────────────────────────────────────────────────────────────

const ENDPOINTS = [
  { key: "affiliates",        label: "Get Affiliates",       segment: "network",     path: "affiliates",           params: {}                                                              },
  { key: "commission-plans",  label: "Get Commission Plans", segment: "network",     path: "commission-plan/index", params: {}                                                             },
  { key: "offers",            label: "Get Offers",           segment: "network",     path: "offers",               params: {}                                                              },
]

// ── Main ──────────────────────────────────────────────────────────────────────

export default function ApiTester({ workspaces }: Props) {
  const [wsId,       setWsId]       = useState<number | null>(null)
  const [endpoint,   setEndpoint]   = useState(ENDPOINTS[0].key)
  const [wsOpen,     setWsOpen]     = useState(false)
  const [loading,    setLoading]    = useState(false)
  const [result,     setResult]     = useState<string | null>(null)
  const [statusCode, setStatusCode] = useState<number | null>(null)

  const selectedWs  = workspaces.find((w) => w.id === wsId)
  const ep          = ENDPOINTS.find((e) => e.key === endpoint)!

  const scaleoBase = selectedWs?.scaleoWorkspace
    ? `https://${selectedWs.scaleoWorkspace}.scaletrk.com/api/v2/${ep.segment}/${ep.path}`
    : null

  const scaleoFull = (() => {
    if (!scaleoBase) return null
    const u = new URL(scaleoBase)
    if (selectedWs?.scaleoAuthToken) u.searchParams.set("api-key", selectedWs.scaleoAuthToken)
    for (const [k, v] of Object.entries(ep.params)) u.searchParams.set(k, v)
    return u.toString()
  })()

  async function handleSend() {
    if (!selectedWs || !scaleoFull) return
    setLoading(true)
    setResult(null)
    setStatusCode(null)
    try {
      const res = await fetch(
        `/api/scaleo-proxy?url=${encodeURIComponent(scaleoFull)}`
      )
      setStatusCode(res.status)
      const text = await res.text()
      try {
        setResult(JSON.stringify(JSON.parse(text), null, 2))
      } catch {
        setResult(text)
      }
    } catch (err) {
      setResult(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={s.root}>

      {/* ── Filters ── */}
      <div className="page-filters">
        <div className={s.filters}>

          {/* Platform */}
          <div className="filter-block">
            <span className="filter-label">Platform</span>
            <Popover open={wsOpen} onOpenChange={setWsOpen}>
              <PopoverTrigger asChild>
                <button className="filter-trigger">
                  <span className="filter-trigger-value">
                    {selectedWs?.name ?? "Select platform"}
                  </span>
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
                          onSelect={() => { setWsId(w.id); setWsOpen(false) }}
                        >
                          {w.name}
                          {w.id === wsId && <CheckIcon className="w-3.5 h-3.5 ml-auto" />}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {/* Endpoint */}
          <div className="filter-block">
            <span className="filter-label">Request</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="filter-trigger" style={{ minWidth: 180 }}>
                  <span className="filter-trigger-value">{ep.label}</span>
                  <ChevronDownIcon className="filter-trigger-icon" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {ENDPOINTS.map((e) => (
                  <DropdownMenuItem key={e.key} onClick={() => setEndpoint(e.key)}>
                    <span style={{ width: 16, display: "inline-flex", flexShrink: 0 }}>
                      {e.key === endpoint && <CheckIcon className="w-3.5 h-3.5" />}
                    </span>
                    {e.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Send */}
          <div className="filter-block" style={{ alignSelf: "flex-end" }}>
            <button
              className="btn-save"
              onClick={handleSend}
              disabled={!wsId || loading}
            >
              {loading ? "Sending…" : "Send"}
            </button>
          </div>

        </div>
      </div>

      {/* URL preview hidden */}

      {/* ── Result ── */}
      <div className={s.resultSection}>
        {result === null && !loading && (
          <div className={s.empty}>Select a platform and press Send</div>
        )}
        {loading && (
          <div className={s.empty}>Loading…</div>
        )}
        {result !== null && !loading && (
          <>
            <div className={s.resultHeader}>
              <span className={s.resultLabel}>Response</span>
              {statusCode !== null && (
                <span className={statusCode < 400 ? s.statusOk : s.statusErr}>
                  {statusCode}
                </span>
              )}
            </div>
            <pre className={s.codeBlock}>{result}</pre>
          </>
        )}
      </div>

    </div>
  )
}
