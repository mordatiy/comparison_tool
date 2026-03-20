type ColorRow = {
  name:         string
  color:        string   // text color (700)
  bg:           string   // soft bg (100)
  hover:        string   // soft hover (200)
  border:       string   // outline border (300-400)
  borderHover:  string   // outline hover border (500)
  outlineBgHover: string // outline hover bg tint
  label:        string
}

const COLORS: ColorRow[] = [
  // ── Current site (--color-text-muted) ──
  {
    name: "--color-text-muted", label: "Site Default",
    color: "#6b7280", bg: "#f3f4f6", hover: "#d1d5db",
    border: "#d1d5db", borderHover: "#6b7280", outlineBgHover: "#e5e7eb",
  },
  // ── Red ──────────────
  {
    name: "red", label: "Red",
    color: "#b91c1c", bg: "#fee2e2", hover: "#fca5a5",
    border: "#fca5a5", borderHover: "#ef4444", outlineBgHover: "#fecaca",
  },
  // ── Amber ────────────
  {
    name: "amber", label: "Amber",
    color: "#b45309", bg: "#fef3c7", hover: "#fcd34d",
    border: "#fcd34d", borderHover: "#f59e0b", outlineBgHover: "#fde68a",
  },
  // ── Yellow ───────────
  {
    name: "yellow", label: "Yellow",
    color: "#854d0e", bg: "#fef9c3", hover: "#fde047",
    border: "#fde047", borderHover: "#eab308", outlineBgHover: "#fef08a",
  },
  // ── Lime ─────────────
  {
    name: "lime", label: "Lime",
    color: "#4d7c0f", bg: "#f7fee7", hover: "#bef264",
    border: "#bef264", borderHover: "#84cc16", outlineBgHover: "#ecfccb",
  },
  // ── Olive (custom) ───
  {
    name: "olive", label: "Olive",
    color: "#3d4a1e", bg: "#f0f2dc", hover: "#c5d16e",
    border: "#c5d16e", borderHover: "#a3b840", outlineBgHover: "#e2e8b8",
  },
  // ── Emerald ──────────
  {
    name: "emerald", label: "Emerald",
    color: "#065f46", bg: "#d1fae5", hover: "#6ee7b7",
    border: "#6ee7b7", borderHover: "#10b981", outlineBgHover: "#a7f3d0",
  },
  // ── Green ────────────
  {
    name: "green", label: "Green",
    color: "#15803d", bg: "#dcfce7", hover: "#86efac",
    border: "#86efac", borderHover: "#22c55e", outlineBgHover: "#bbf7d0",
  },
  // ── Cyan ─────────────
  {
    name: "cyan", label: "Cyan",
    color: "#0e7490", bg: "#cffafe", hover: "#67e8f9",
    border: "#67e8f9", borderHover: "#06b6d4", outlineBgHover: "#a5f3fc",
  },
  // ── Sky ──────────────
  {
    name: "sky", label: "Sky",
    color: "#0369a1", bg: "#e0f2fe", hover: "#7dd3fc",
    border: "#7dd3fc", borderHover: "#0ea5e9", outlineBgHover: "#bae6fd",
  },
  // ── Mist (custom) ────
  {
    name: "mist", label: "Mist",
    color: "#0c4a6e", bg: "#dbeafe", hover: "#93c5fd",
    border: "#93c5fd", borderHover: "#3b82f6", outlineBgHover: "#bfdbfe",
  },
  // ── Indigo ───────────
  {
    name: "indigo", label: "Indigo",
    color: "#4338ca", bg: "#e0e7ff", hover: "#a5b4fc",
    border: "#a5b4fc", borderHover: "#6366f1", outlineBgHover: "#c7d2fe",
  },
  // ── Purple ───────────
  {
    name: "purple", label: "Purple",
    color: "#7e22ce", bg: "#f3e8ff", hover: "#d8b4fe",
    border: "#d8b4fe", borderHover: "#a855f7", outlineBgHover: "#e9d5ff",
  },
  // ── Slate ────────────
  {
    name: "slate", label: "Slate",
    color: "#1e293b", bg: "#e2e8f0", hover: "#94a3b8",
    border: "#94a3b8", borderHover: "#475569", outlineBgHover: "#cbd5e1",
  },
  // ── Stone ────────────
  {
    name: "stone", label: "Stone",
    color: "#292524", bg: "#e7e5e4", hover: "#a8a29e",
    border: "#a8a29e", borderHover: "#57534e", outlineBgHover: "#d6d3d1",
  },
]

export default function ColorsPage() {
  return (
    <>
      <h1 className="page-title">Color Palette</h1>
      <div className="page">
        <div className="page-content">
          <table className="palette-table">
            <thead>
              <tr>
                <th className="palette-th">Color</th>
                <th className="palette-th">Swatch</th>
                <th className="palette-th">Text</th>
                <th className="palette-th">Bold</th>
                <th className="palette-th">Link</th>
                <th className="palette-th palette-th--group">Outline</th>
                <th className="palette-th palette-th--group">Soft</th>
              </tr>
            </thead>
            <tbody>
              {COLORS.map((row) => (
                <tr key={row.name} className="palette-row">
                  <td className="palette-td palette-td--name">{row.name}</td>
                  <td className="palette-td">
                    <span className="palette-swatch" style={{ background: row.bg, borderColor: row.border }} />
                  </td>
                  <td className="palette-td">
                    <span style={{ color: row.color }}>{row.label}</span>
                  </td>
                  <td className="palette-td">
                    <span style={{ color: row.color, fontWeight: 700 }}>{row.label}</span>
                  </td>
                  <td className="palette-td">
                    <a href="#" style={{ color: row.color, textDecoration: "underline" }}>{row.label}</a>
                  </td>

                  {/* Outline */}
                  <td className="palette-td">
                    <button
                      className="palette-btn palette-btn--outline"
                      style={{
                        color:       row.color,
                        borderColor: row.border,
                        "--btn-hover-bg":     row.outlineBgHover,
                        "--btn-hover-border": row.borderHover,
                        "--btn-color":        row.color,
                      } as React.CSSProperties}
                    >
                      {row.label}
                    </button>
                  </td>

                  {/* Soft */}
                  <td className="palette-td">
                    <button
                      className="palette-btn palette-btn--soft"
                      style={{
                        color:           row.color,
                        background:      row.bg,
                        borderColor:     row.bg,
                        "--btn-hover":   row.hover,
                        "--btn-color":   row.color,
                      } as React.CSSProperties}
                    >
                      {row.label}
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
