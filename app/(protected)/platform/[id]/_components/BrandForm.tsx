"use client"

import { useState, useTransition } from "react"
import { updateBrand } from "../_actions"
import type { BrandDetail } from "@/db/queries/platform"
import type { SyncPeriod } from "@prisma/client"
import s from "../platform.module.css"
import FieldSelect from "./FieldSelect"

type Tab = "reg" | "tr" | "act"

type Props = {
  brand:       BrandDetail
  workspaceId: number
  regSync:     SyncPeriod
  trSync:      SyncPeriod
  actSync:     SyncPeriod
}

const SYNC_OPTIONS = [
  { value: "off",    label: "off"    },
  { value: "hourly", label: "hourly" },
  { value: "daily",  label: "daily"  },
]

const METHOD_OPTIONS = [
  { value: "GET",  label: "GET"  },
  { value: "POST", label: "POST" },
]

export default function BrandForm({ brand, workspaceId, regSync, trSync, actSync }: Props) {
  const [isPending, startTransition] = useTransition()
  const [activeTab, setActiveTab]    = useState<Tab>("reg")

  const [name,         setName]         = useState(brand.name)
  const [scaleoId,     setScaleoId]     = useState(brand.scaleoId     ?? "")
  const [clientRegUrl, setClientRegUrl] = useState(brand.clientRegUrl ?? "")
  const [clientTrUrl,  setClientTrUrl]  = useState(brand.clientTrUrl  ?? "")
  const [clientActUrl, setClientActUrl] = useState(brand.clientActUrl ?? "")

  const [regSyncVal, setRegSyncVal] = useState<SyncPeriod>(regSync)
  const [trSyncVal,  setTrSyncVal]  = useState<SyncPeriod>(trSync)
  const [actSyncVal, setActSyncVal] = useState<SyncPeriod>(actSync)

  // Method & API-KEY per tab (local state, DB schema будет расширена позже)
  const [regMethod,  setRegMethod]  = useState("GET")
  const [trMethod,   setTrMethod]   = useState("GET")
  const [actMethod,  setActMethod]  = useState("GET")
  const [regApiKey,  setRegApiKey]  = useState("")
  const [trApiKey,   setTrApiKey]   = useState("")
  const [actApiKey,  setActApiKey]  = useState("")

  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleSave() {
    setError(null)
    setSaved(false)
    startTransition(async () => {
      try {
        await updateBrand(brand.id, workspaceId, {
          name,
          scaleoId,
          clientRegUrl,
          clientTrUrl,
          clientActUrl,
          regSync: regSyncVal,
          trSync:  trSyncVal,
          actSync: actSyncVal,
        })
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      } catch {
        setError("Failed to save")
      }
    })
  }

  // Helper: current tab's sync/url/method/apiKey state
  const tabData = {
    reg: { syncVal: regSyncVal, setSyncVal: setRegSyncVal, url: clientRegUrl, setUrl: setClientRegUrl, method: regMethod, setMethod: setRegMethod, apiKey: regApiKey, setApiKey: setRegApiKey, urlLabel: "REG URL" },
    tr:  { syncVal: trSyncVal,  setSyncVal: setTrSyncVal,  url: clientTrUrl,  setUrl: setClientTrUrl,  method: trMethod,  setMethod: setTrMethod,  apiKey: trApiKey,  setApiKey: setTrApiKey,  urlLabel: "TR URL"  },
    act: { syncVal: actSyncVal, setSyncVal: setActSyncVal, url: clientActUrl, setUrl: setClientActUrl, method: actMethod, setMethod: setActMethod, apiKey: actApiKey, setApiKey: setActApiKey, urlLabel: "ACT URL" },
  }
  const tab = tabData[activeTab]

  return (
    <div className={`${s.block} ${s.blockBrand}`}>

      {/* 4-column grid */}
      <div className={s.brandGrid}>

        {/* Col 1: Brand Name */}
        <div className={s.col}>
          <div className={s.field}>
            <label className={s.label}>Brand Name</label>
            <input
              className={`${s.input} ${s.inputNameBrand}`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Brand name"
            />
          </div>
        </div>

        {/* Col 2: Scaleo Brand ID */}
        <div className={s.col}>
          <div className={s.field}>
            <label className={s.label}>Scaleo Brand ID</label>
            <input
              className={`${s.input} ${s.inputMono}`}
              value={scaleoId}
              onChange={(e) => setScaleoId(e.target.value)}
              placeholder="e.g. 1"
            />
          </div>
        </div>

        {/* Col 3: empty */}
        <div className={s.col} />

        {/* Col 4: Actions */}
        <div className={s.actionsCol}>
          <button className="btn-func">Import Brand Settings</button>
        </div>

      </div>

      {/* Tabs */}
      <div className={s.tabList}>
        {(["reg", "tr", "act"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`${s.tabItem} ${activeTab === t ? s.tabItemActive : ""}`}
          >
            {t === "reg" ? "Registrations" : t === "tr" ? "Transactions" : "Activity"}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className={s.tabContent}>
        {tab.syncVal === "off" ? (
          /* Sync = off — only show period selector */
          <div className={s.tabGrid}>
            <div className={s.field}>
              <label className={s.label}>Sync Period</label>
              <FieldSelect
                value={tab.syncVal}
                options={SYNC_OPTIONS}
                onChange={(v) => tab.setSyncVal(v as SyncPeriod)}
              />
            </div>
          </div>
        ) : (
          /* Sync = hourly | daily — show full config */
          <div className={s.syncConfigGrid}>
            <div className={s.field}>
              <label className={s.label}>Sync Period</label>
              <FieldSelect
                value={tab.syncVal}
                options={SYNC_OPTIONS}
                onChange={(v) => tab.setSyncVal(v as SyncPeriod)}
              />
            </div>
            <div className={s.field}>
              <label className={s.label}>{tab.urlLabel}</label>
              <input
                className={`${s.input} ${s.inputMono}`}
                value={tab.url}
                onChange={(e) => tab.setUrl(e.target.value)}
                placeholder="https://…"
              />
            </div>
            <div className={s.field}>
              <label className={s.label}>Method</label>
              <FieldSelect
                value={tab.method}
                options={METHOD_OPTIONS}
                onChange={(v) => tab.setMethod(v)}
              />
            </div>
            <div className={s.field}>
              <label className={s.label}>API Key</label>
              <input
                className={`${s.input} ${s.inputMono}`}
                value={tab.apiKey}
                onChange={(e) => tab.setApiKey(e.target.value)}
                placeholder="API key"
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className={s.footer}>
        {error && <span className={s.errorMsg}>{error}</span>}
        {saved && <span className={s.savedMsg}>Saved</span>}
        <button className="btn-save" onClick={handleSave} disabled={isPending}>
          {isPending ? "Saving…" : "Save"}
        </button>
      </div>

    </div>
  )
}
