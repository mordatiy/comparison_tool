"use client"

import { useId }    from "react"
import { Switch }   from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import s from "../analytics.module.css"

// ── Types ─────────────────────────────────────────────────────────────────────

export type GroupState = {
  REG: { enabled: boolean; regCount: boolean }
  TR: {
    enabled: boolean
    dep: { count: boolean; amount: boolean }
    wdr: { count: boolean; amount: boolean }
  }
  ACT: {
    enabled: boolean
    bet: { count: boolean; qty: boolean; amount: boolean }
    win: { count: boolean; qty: boolean; amount: boolean }
    bon: { count: boolean; qty: boolean; amount: boolean }
  }
}

export const makeDefaultGroupState = (): GroupState => ({
  REG: { enabled: false, regCount: true },
  TR:  {
    enabled: false,
    dep: { count: true, amount: true },
    wdr: { count: true, amount: true },
  },
  ACT: {
    enabled: true,
    bet: { count: true, qty: true, amount: true },
    win: { count: true, qty: true, amount: true },
    bon: { count: true, qty: true, amount: true },
  },
})

// ── Helpers ───────────────────────────────────────────────────────────────────

function CbRow({
  checked,
  label,
  onToggle,
  disabled,
}: {
  checked:  boolean
  label:    string
  onToggle: () => void
  disabled?: boolean
}) {
  const uid = useId()
  return (
    <label className={s.eventCbRow} data-disabled={disabled ? "true" : undefined}>
      <Checkbox
        id={uid}
        checked={checked}
        onCheckedChange={onToggle}
        disabled={disabled}
      />
      <span>{label}</span>
    </label>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function EventGroupFilter({
  value,
  onChange,
}: {
  value:    GroupState
  onChange: (v: GroupState) => void
}) {
  const v = value

  const set = (path: (v: GroupState) => void) => {
    const next: GroupState = JSON.parse(JSON.stringify(v))
    path(next)
    onChange(next)
  }

  return (
    <div className={s.eventsGroup}>

      {/* ── REG ── */}
      <div className={s.eventCol}>
        <div className={s.eventColHeader}>
          <Switch
            checked={v.REG.enabled}
            onCheckedChange={() => set((s) => (s.REG.enabled = !s.REG.enabled))}
          />
          REG
        </div>
        <div className={s.eventFields}>
          <div className={s.eventInlineRow} data-disabled={!v.REG.enabled ? "true" : undefined}>
            <span className={s.eventSubLabel}>REG:</span>
            <CbRow
              checked={v.REG.regCount}
              label="Count"
              onToggle={() => set((s) => (s.REG.regCount = !s.REG.regCount))}
              disabled={!v.REG.enabled}
            />
          </div>
        </div>
      </div>

      {/* ── TR ── */}
      <div className={s.eventCol}>
        <div className={s.eventColHeader}>
          <Switch
            checked={v.TR.enabled}
            onCheckedChange={() => set((s) => (s.TR.enabled = !s.TR.enabled))}
          />
          TR
        </div>
        <div className={s.eventFields}>
          <div className={s.eventInlineRow} data-disabled={!v.TR.enabled ? "true" : undefined}>
            <span className={s.eventSubLabel}>DEP:</span>
            <CbRow checked={v.TR.dep.count}  label="Count"  onToggle={() => set((s) => (s.TR.dep.count  = !s.TR.dep.count))}  disabled={!v.TR.enabled} />
            <CbRow checked={v.TR.dep.amount} label="Amount" onToggle={() => set((s) => (s.TR.dep.amount = !s.TR.dep.amount))} disabled={!v.TR.enabled} />
          </div>
          <div className={s.eventInlineRow} data-disabled={!v.TR.enabled ? "true" : undefined}>
            <span className={s.eventSubLabel}>WDR:</span>
            <CbRow checked={v.TR.wdr.count}  label="Count"  onToggle={() => set((s) => (s.TR.wdr.count  = !s.TR.wdr.count))}  disabled={!v.TR.enabled} />
            <CbRow checked={v.TR.wdr.amount} label="Amount" onToggle={() => set((s) => (s.TR.wdr.amount = !s.TR.wdr.amount))} disabled={!v.TR.enabled} />
          </div>
        </div>
      </div>

      {/* ── ACT ── */}
      <div className={s.eventCol}>
        <div className={s.eventColHeader}>
          <Switch
            checked={v.ACT.enabled}
            onCheckedChange={() => set((s) => (s.ACT.enabled = !s.ACT.enabled))}
          />
          ACT
        </div>
        <div className={s.eventFields}>
          {(["bet", "win", "bon"] as const).map((k) => (
            <div key={k} className={s.eventInlineRow} data-disabled={!v.ACT.enabled ? "true" : undefined}>
              <span className={s.eventSubLabel}>{k.toUpperCase()}:</span>
              <CbRow checked={v.ACT[k].count}  label="Count"  onToggle={() => set((s) => (s.ACT[k].count  = !s.ACT[k].count))}  disabled={!v.ACT.enabled} />
              <CbRow checked={v.ACT[k].qty}    label="Qty"    onToggle={() => set((s) => (s.ACT[k].qty    = !s.ACT[k].qty))}    disabled={!v.ACT.enabled} />
              <CbRow checked={v.ACT[k].amount} label="Amount" onToggle={() => set((s) => (s.ACT[k].amount = !s.ACT[k].amount))} disabled={!v.ACT.enabled} />
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
