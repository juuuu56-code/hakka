import { ChevronDown, Languages } from "lucide-react"
import { DIALECTS, dialectKeys, type Dialect } from "@/lib/domain"

export function DialectSwitcher({ value, onChange }: { value: Dialect; onChange: (value: Dialect) => void }) {
  return (
    <label className="dialect-switcher">
      <Languages size={17} aria-hidden />
      <select value={value} onChange={(event) => onChange(event.target.value as Dialect)} aria-label="選擇客語腔調">
        {dialectKeys.map((dialect) => <option key={dialect} value={dialect}>{DIALECTS[dialect].label}腔</option>)}
      </select>
      <ChevronDown size={15} aria-hidden />
    </label>
  )
}

