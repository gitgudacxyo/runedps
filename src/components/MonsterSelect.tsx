import { useMemo, useState } from 'react'
import { MONSTER_CATEGORIES, MONSTERS } from '../data/monsters'
import type { Monster } from '../data/types'

interface Props {
  selected: Monster
  onSelect: (m: Monster) => void
}

export function MonsterSelect({ selected, onSelect }: Props) {
  const [category, setCategory] = useState<string>('boss')
  const [query, setQuery] = useState('')

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return MONSTERS.filter((m) => {
      if (category !== 'all' && m.category !== category) return false
      if (q && !m.name.toLowerCase().includes(q)) return false
      return true
    })
  }, [category, query])

  return (
    <div className="monster-panel">
      <div className="section-head">
        <h2>Target</h2>
        <p>Compare your setup against bosses and monsters.</p>
      </div>

      <div className="chip-row">
        {MONSTER_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`chip ${category === c.id ? 'on' : ''}`}
            onClick={() => setCategory(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <input
        className="search"
        placeholder="Search monsters…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="monster-list">
        {list.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`monster-row ${selected.id === m.id ? 'selected' : ''}`}
            onClick={() => onSelect(m)}
          >
            <div>
              <div className="monster-name">{m.name}</div>
              <div className="monster-sub">
                {m.hitpoints} HP · Def {m.defence}
                {m.undead ? ' · Undead' : ''}
              </div>
            </div>
            <div className="monster-defs">
              <span title="Stab">S{m.stabDef}</span>
              <span title="Slash">L{m.slashDef}</span>
              <span title="Crush">C{m.crushDef}</span>
              <span title="Magic">M{m.magicDef}</span>
              <span title="Ranged">R{m.rangedDef}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
