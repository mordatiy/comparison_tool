"use client"

import React, { useMemo, useState, useEffect } from "react"
import useSWR from "swr"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/20/solid"
import EventGroupFilter, { GroupState, makeDefaultGroupState } from "./EventGroupFilter"
import s from "../analytics.module.css"

// ── Types ────────────────────────────────────────────────────────────────────

type Metrics = {
  regCount:  number
  ftdCount:  number; ftdQty:  number; ftdAmount:  number
  depCount:  number; depQty:  number; depAmount:  number
  wdrCount:  number; wdrQty:  number; wdrAmount:  number
  betCount:  number; betQty:  number; betAmount:  number
  winCount:  number; winQty:  number; winAmount:  number
  bonCount:  number; bonQty:  number; bonAmount:  number
}
type MetricKey = keyof Metrics
type SourcePair = { client: Metrics; scaleo: Metrics }

type WorkspaceOption = {
  id:     number
  name:   string
  brands: { id: string; name: string }[]
}

type Props = {
  workspaces:    WorkspaceOption[]
  defaultWsId:   number | null
  defaultPeriod: string
}

// ── Constants ────────────────────────────────────────────────────────────────

const HOURS      = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`)
const WEEKDAYS   = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const DATE_PRESETS = [
  { key: "1d",  days: 1,  label: "Last 1 day"   },
  { key: "7d",  days: 7,  label: "Last 7 days"  },
  { key: "14d", days: 14, label: "Last 14 days" },
  { key: "30d", days: 30, label: "Last 30 days" },
  { key: "60d", days: 60, label: "Last 60 days" },
  { key: "90d", days: 90, label: "Last 90 days" },
]

const DATE_COL_W = 160
const SRC_COL_W  = 120

// ── Column spec builder ───────────────────────────────────────────────────────

type TypeSpec  = { typeLabel: string; cols: { key: MetricKey; label: string }[] }
type GroupSpec = { groupLabel: string; types: TypeSpec[] }

function buildSpecs(gs: GroupState): GroupSpec[] {
  const specs: GroupSpec[] = []

  if (gs.REG.enabled) {
    const cols: TypeSpec["cols"] = []
    if (gs.REG.regCount) cols.push({ key: "regCount", label: "Regs" })
    if (cols.length) specs.push({ groupLabel: "REG", types: [{ typeLabel: "REG", cols }] })
  }

  if (gs.TR.enabled) {
    const types: TypeSpec[] = []
    const dep: TypeSpec["cols"] = []
    if (gs.TR.dep.count)  dep.push({ key: "depCount",  label: "Count"  })
    if (gs.TR.dep.amount) dep.push({ key: "depAmount", label: "Amount" })
    if (dep.length) types.push({ typeLabel: "DEP", cols: dep })

    const wdr: TypeSpec["cols"] = []
    if (gs.TR.wdr.count)  wdr.push({ key: "wdrCount",  label: "Count"  })
    if (gs.TR.wdr.amount) wdr.push({ key: "wdrAmount", label: "Amount" })
    if (wdr.length) types.push({ typeLabel: "WDR", cols: wdr })

    if (types.length) specs.push({ groupLabel: "TR", types })
  }

  if (gs.ACT.enabled) {
    const types: TypeSpec[] = []
    ;(["bet", "win", "bon"] as const).forEach((k) => {
      const label = k[0].toUpperCase() + k.slice(1)
      const cols: TypeSpec["cols"] = []
      if (gs.ACT[k].count)  cols.push({ key: `${k}Count`  as MetricKey, label: "Count"  })
      if (gs.ACT[k].qty)    cols.push({ key: `${k}Qty`    as MetricKey, label: "Qty"    })
      if (gs.ACT[k].amount) cols.push({ key: `${k}Amount` as MetricKey, label: "Amount" })
      if (cols.length) types.push({ typeLabel: label.toUpperCase(), cols })
    })
    if (types.length) specs.push({ groupLabel: "ACT", types })
  }

  return specs
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function zero(): Metrics {
  return {
    regCount: 0, ftdCount: 0, ftdQty: 0, ftdAmount: 0,
    depCount: 0, depQty: 0, depAmount: 0, wdrCount: 0, wdrQty: 0, wdrAmount: 0,
    betCount: 0, betQty: 0, betAmount: 0, winCount: 0, winQty: 0, winAmount: 0,
    bonCount: 0, bonQty: 0, bonAmount: 0,
  }
}

function isAmountKey(k: MetricKey) {
  return String(k).endsWith("Amount")
}

function fmtVal(key: MetricKey, v: number): string {
  if (typeof v !== "number") return "—"
  if (isAmountKey(key))
    return `$ ${new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v)}`
  if (Math.abs(v) >= 1000) return new Intl.NumberFormat().format(v)
  return String(v)
}

function approxClass(client: number, scaleo: number): string {
  const a = client ?? 0
  const b = scaleo ?? 0
  if (a === 0) return ""
  const r = b / a
  if (r > 0 && r < 0.9)  return s.boxRed
  if (r >= 0.9 && r < 0.98) return s.boxOrange
  if (r >= 0.98 && r < 1)   return s.boxYellow
  if (r === 1)               return s.boxGreen
  if (r > 1)                 return s.boxIndigo
  return ""
}

const fetcher = (u: string) => fetch(u).then((r) => r.json())

// ── Sub-components ────────────────────────────────────────────────────────────

function SourceRows() {
  return (
    <div className={s.srcRows}>
      <div className={s.srcCell}>Data</div>
      <div className={s.srcCell}>Client</div>
      <div className={s.srcCell}>Scaleo</div>
    </div>
  )
}

function MetricCell({
  metricKey,
  client,
  scaleo,
  label,
  small,
}: {
  metricKey: MetricKey
  client:    number
  scaleo:    number
  label:     string
  small?:    boolean
}) {
  const cls = approxClass(client, scaleo)
  return (
    <div className={s.metricCell}>
      <div className={s.metricLabel}>{label}</div>
      <div className={s.metricRow}>
        <div className={`${s.metricBox} ${cls} ${small ? s.metricBoxSmall : ""}`}>
          {fmtVal(metricKey, client)}
        </div>
      </div>
      <div className={s.metricRow}>
        <div className={`${s.metricBox} ${cls} ${small ? s.metricBoxSmall : ""}`}>
          {fmtVal(metricKey, scaleo)}
        </div>
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function AnalyticsViewer({ workspaces, defaultWsId, defaultPeriod }: Props) {
  const [wsId,        setWsId]        = useState<number | null>(defaultWsId)
  const [brandIds,    setBrandIds]    = useState<string[]>(() => {
    const ws = workspaces.find((w) => w.id === defaultWsId)
    return ws ? ws.brands.map((b) => b.id) : []
  })
  const [period,      setPeriod]      = useState(defaultPeriod)
  const [gState,      setGState]      = useState<GroupState>(makeDefaultGroupState())
  const [open,        setOpen]        = useState<Record<string, boolean>>({})
  const [wsOpen,      setWsOpen]      = useState(false)

  const selectedWs = workspaces.find((w) => w.id === wsId)

  useEffect(() => {
    const ws = workspaces.find((w) => w.id === wsId)
    setBrandIds(ws ? ws.brands.map((b) => b.id) : [])
    setOpen({})
  }, [wsId])
  useEffect(() => { setOpen({}) }, [period])

  const toggleDay   = (d: string) => setOpen((p) => ({ ...p, [d]: !p[d] }))
  const toggleBrand = (id: string) =>
    setBrandIds((prev) => prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id])

  const dates = useMemo(() => {
    const days = DATE_PRESETS.find((p) => p.key === period)?.days ?? 7
    return Array.from({ length: days }, (_, i) => {
      const d = new Date()
      d.setUTCHours(0, 0, 0, 0)
      d.setUTCDate(d.getUTCDate() - i)
      return d.toISOString().slice(0, 10)
    })
  }, [period])

  const from = dates[dates.length - 1]
  const to   = dates[0]

  const brandIdsStr = useMemo(
    () => (brandIds.length ? [...brandIds].sort().join(",") : ""),
    [brandIds]
  )

  const swrKey = wsId
    ? `/api/analytics/summary?wsId=${wsId}&from=${from}&to=${to}${brandIdsStr ? `&brandIds=${encodeURIComponent(brandIdsStr)}` : ""}`
    : null

  const { data, isLoading, error } = useSWR(swrKey, fetcher, { revalidateOnFocus: false })

  const daily:  Record<string, SourcePair> = data?.data?.daily  || {}
  const hourly: Record<string, SourcePair> = data?.data?.hourly || {}

  const specs = useMemo(() => buildSpecs(gState), [gState])

  return (
    <>
      {/* ── Filters ── */}
      <div className="page-filters">
        <div className={s.filtersGrid}>

          {/* Col 1: Platform + Period */}
          <div className={s.filtersLeft}>

            {/* Platform — Popover + Command с поиском */}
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

            {/* Period — DropdownMenu */}
            <div className="filter-block">
              <span className="filter-label">Period</span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="filter-trigger" style={{ minWidth: 80 }}>
                    <span className="filter-trigger-value">{period}</span>
                    <ChevronDownIcon className="filter-trigger-icon" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {DATE_PRESETS.map((p) => (
                    <DropdownMenuItem
                      key={p.key}
                      onClick={() => setPeriod(p.key)}
                      className={p.key === period ? "font-medium" : ""}
                    >
                      <span style={{ width: 16, display: "inline-flex", flexShrink: 0 }}>
                        {p.key === period && <CheckIcon className="w-3.5 h-3.5" />}
                      </span>
                      {p.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Col 2: Brands */}
          {selectedWs && (
            <div className={s.filtersCol2}>
              <span className="filter-label">Brands</span>
              <div className={s.brandsList}>
                {selectedWs.brands.map((b) => (
                  <label key={b.id} className={s.brandItem}>
                    <Switch
                      checked={brandIds.includes(b.id)}
                      onCheckedChange={() => toggleBrand(b.id)}
                    />
                    <span className={s.brandItemName}>{b.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Col 3: Event groups */}
          <div className={s.filtersRight}>
            <EventGroupFilter value={gState} onChange={setGState} />
          </div>
        </div>
      </div>

      {/* ── Table ── */}
      <div className={s.tableSection}>
        {!wsId ? (
          <div className={s.empty}>Select a platform to view analytics</div>
        ) : error ? (
          <div className={s.errorMsg}>Failed to load data</div>
        ) : isLoading ? (
          <div className={s.empty}>Loading…</div>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                {/* Row 1: Date | Source | Groups */}
                <tr>
                  <th
                    rowSpan={2}
                    className={s.thDate}
                    style={{ width: DATE_COL_W }}
                  >
                    Date
                  </th>
                  <th
                    rowSpan={2}
                    className={s.thSrc}
                    style={{ width: SRC_COL_W, left: DATE_COL_W }}
                  >
                    Source
                  </th>
                  {specs.map((g) => {
                    const span = g.types.reduce((acc, t) => acc + t.cols.length, 0)
                    if (!span) return null
                    return (
                      <th key={`G-${g.groupLabel}`} colSpan={span} className={s.thGroup}>
                        {g.groupLabel}
                      </th>
                    )
                  })}
                </tr>

                {/* Row 2: Types */}
                <tr>
                  {specs.flatMap((g) =>
                    g.types.map((t) => {
                      const span = t.cols.length
                      if (!span) return null
                      return (
                        <th
                          key={`T-${g.groupLabel}-${t.typeLabel}`}
                          colSpan={span}
                          className={s.thType}
                        >
                          {t.typeLabel}
                        </th>
                      )
                    })
                  )}
                </tr>
              </thead>

              <tbody>
                {dates.map((date, idx) => {
                  const d         = new Date(date)
                  const isWeekend = [0, 6].includes(d.getUTCDay())
                  const rowCls    = isWeekend ? s.rowWeekend : idx % 2 ? s.rowAlt : s.rowBase
                  const dayPair   = daily[date] || { client: zero(), scaleo: zero() }

                  return (
                    <React.Fragment key={date}>
                      {/* Day row */}
                      <tr className={`${s.row} ${rowCls}`}>
                        <td className={`${s.tdDate} ${rowCls}`} style={{ width: DATE_COL_W }}>
                          <div className={s.dateCell}>
                            <button
                              className={s.expandBtn}
                              onClick={() => toggleDay(date)}
                              aria-label={open[date] ? "Collapse" : "Expand"}
                            >
                              {open[date] ? "▾" : "▸"}
                            </button>
                            <div>
                              <div className={s.dateStr}>{date}</div>
                              <div className={s.dateDay}>{WEEKDAYS[d.getUTCDay()]}</div>
                            </div>
                          </div>
                        </td>
                        <td className={`${s.tdSrc} ${rowCls}`} style={{ width: SRC_COL_W, left: DATE_COL_W }}>
                          <SourceRows />
                        </td>
                        {specs.flatMap((g) =>
                          g.types.flatMap((t) =>
                            t.cols.map((col) => (
                              <td key={`D-${date}-${col.key}`} className={s.tdMetric}>
                                <MetricCell
                                  metricKey={col.key}
                                  label={col.label}
                                  client={dayPair.client[col.key]}
                                  scaleo={dayPair.scaleo[col.key]}
                                />
                              </td>
                            ))
                          )
                        )}
                      </tr>

                      {/* Hour rows */}
                      {open[date] &&
                        HOURS.map((h) => {
                          const hKey    = `${date}|${h}`
                          const hPair   = hourly[hKey] || { client: zero(), scaleo: zero() }
                          return (
                            <tr key={hKey} className={s.rowHour}>
                              <td className={`${s.tdDate} ${s.tdDateHour}`} style={{ width: DATE_COL_W }}>
                                <div className={s.hourLabel}>{h}</div>
                              </td>
                              <td className={s.tdSrc} style={{ width: SRC_COL_W, left: DATE_COL_W, background: "white" }}>
                                <SourceRows />
                              </td>
                              {specs.flatMap((g) =>
                                g.types.flatMap((t) =>
                                  t.cols.map((col) => (
                                    <td key={`H-${hKey}-${col.key}`} className={s.tdMetric}>
                                      <MetricCell
                                        metricKey={col.key}
                                        label={col.label}
                                        client={hPair.client[col.key]}
                                        scaleo={hPair.scaleo[col.key]}
                                        small
                                      />
                                    </td>
                                  ))
                                )
                              )}
                            </tr>
                          )
                        })}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
