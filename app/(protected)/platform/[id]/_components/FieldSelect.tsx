"use client"

import { useState } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CheckIcon, ChevronDownIcon } from "@heroicons/react/20/solid"

type Option = { value: string; label: string }

type Props = {
  value:    string
  options:  Option[]
  onChange: (value: string) => void
}

export default function FieldSelect({ value, options, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const current = options.find((o) => o.value === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="field-select-trigger">
          <span className="field-select-value">{current?.label ?? "—"}</span>
          <ChevronDownIcon className="field-select-icon" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="field-select-popover" align="start">
        <div className="field-select-list">
          {options.map((opt) => (
            <button
              key={opt.value}
              className={`field-select-item ${opt.value === value ? "field-select-item--active" : ""}`}
              onClick={() => { onChange(opt.value); setOpen(false) }}
            >
              <span className="field-select-item-check">
                {opt.value === value && <CheckIcon className="w-3.5 h-3.5" />}
              </span>
              {opt.label}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
