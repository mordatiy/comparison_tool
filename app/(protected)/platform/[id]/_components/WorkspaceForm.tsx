"use client"

import { useState, useTransition } from "react"
import { updateWorkspace, createBrand } from "../_actions"
import type { PlatformDetail, IntegrationTypeOption } from "@/db/queries/platform"
import type { WorkspaceStatus } from "@prisma/client"
import s from "../platform.module.css"
import FieldSelect from "./FieldSelect"

type Props = {
  platform:         PlatformDetail
  integrationTypes: IntegrationTypeOption[]
}

const STATUS_OPTIONS = [
  { value: "active",   label: "active"   },
  { value: "inactive", label: "inactive" },
]

export default function WorkspaceForm({ platform, integrationTypes }: Props) {
  const [isPending,       startTransition]       = useTransition()
  const [isAddingBrand,   startAddBrandTransition] = useTransition()

  const [name,               setName]               = useState(platform.name)
  const [status,             setStatus]             = useState<WorkspaceStatus>(platform.status)
  const [scaleoWorkspace,    setScaleoWorkspace]    = useState(platform.scaleoWorkspace    ?? "")
  const [scaleoAuthToken,    setScaleoAuthToken]    = useState(platform.scaleoAuthToken    ?? "")
  const [integrationTypeId,  setIntegrationTypeId]  = useState<number | null>(platform.integrationTypeId)
  const [isSchedulerEnabled, setIsSchedulerEnabled] = useState(platform.isSchedulerEnabled)

  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const integrationOptions = [
    { value: "",   label: "— not set —" },
    ...integrationTypes.map((t) => ({ value: String(t.id), label: t.type })),
  ]

  function handleSave() {
    setError(null)
    setSaved(false)
    startTransition(async () => {
      try {
        await updateWorkspace(platform.id, {
          name,
          status,
          scaleoWorkspace,
          scaleoAuthToken,
          integrationTypeId,
          isSchedulerEnabled,
        })
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      } catch {
        setError("Failed to save")
      }
    })
  }

  return (
    <div>

      <div className={s.workspaceGrid}>

        {/* Col 1: Name + Status */}
        <div className={s.col}>
          <div className={s.field}>
            <label className={s.label}>Platform Name</label>
            <input
              className={`${s.input} ${s.inputNamePlatform}`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. TheMoneyFactory"
            />
          </div>
          <div className={s.field}>
            <label className={s.label}>Status</label>
            <FieldSelect
              value={status}
              options={STATUS_OPTIONS}
              onChange={(v) => setStatus(v as WorkspaceStatus)}
            />
          </div>
        </div>

        {/* Col 2: Scaleo Workspace + Auth Token */}
        <div className={s.col}>
          <div className={s.field}>
            <label className={s.label}>Scaleo Workspace</label>
            <input
              className={s.input}
              value={scaleoWorkspace}
              onChange={(e) => setScaleoWorkspace(e.target.value)}
              placeholder="e.g. themoneyfactory"
            />
          </div>
          <div className={s.field}>
            <label className={s.label}>Scaleo Auth Token</label>
            <input
              className={`${s.input} ${s.inputMono}`}
              value={scaleoAuthToken}
              onChange={(e) => setScaleoAuthToken(e.target.value)}
              placeholder="Base64 token"
            />
          </div>
        </div>

        {/* Col 3: Integration Type + Scheduler */}
        <div className={s.col}>
          <div className={s.field}>
            <label className={s.label}>Integration Type</label>
            <FieldSelect
              value={integrationTypeId ? String(integrationTypeId) : ""}
              options={integrationOptions}
              onChange={(v) => setIntegrationTypeId(v ? Number(v) : null)}
            />
          </div>
          <div className={s.field}>
            <label className={s.label}>Scheduler</label>
            <div className={s.toggleRow}>
              <label className={s.toggle}>
                <input
                  type="checkbox"
                  checked={isSchedulerEnabled}
                  onChange={(e) => setIsSchedulerEnabled(e.target.checked)}
                />
                <span className={s.toggleSlider} />
              </label>
              <span className={s.toggleLabel}>
                {isSchedulerEnabled ? "enabled" : "disabled"}
              </span>
            </div>
          </div>
        </div>

        {/* Col 4: Action buttons */}
        <div className={s.actionsCol}>
          <button className="btn-func">Import Settings</button>
          <button className="btn-func">Test Connect</button>
        </div>

      </div>

      <div className={s.footer}>
        {error && <span className={s.errorMsg}>{error}</span>}
        {saved && <span className={s.savedMsg}>Saved</span>}
        <button className="btn-save" onClick={handleSave} disabled={isPending}>
          {isPending ? "Saving…" : "Save"}
        </button>
        <button
          className="btn-func"
          style={{ marginLeft: "auto" }}
          disabled={isAddingBrand}
          onClick={() => startAddBrandTransition(() => createBrand(platform.id))}
        >
          {isAddingBrand ? "Adding…" : "+ Add Brand"}
        </button>
      </div>

      <hr className={s.divider} />

    </div>
  )
}
