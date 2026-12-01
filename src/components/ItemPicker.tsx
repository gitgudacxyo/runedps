import { useMemo, useState } from 'react'
import { itemIconUrl, itemsForSlot } from '../data/items'
import type { Item, Slot } from '../data/types'

interface Props {
  slot: Slot
  equipped: Item | null
  onPick: (item: Item | null) => void
  onClose: () => void
}

export function ItemPicker({ slot, equipped, onPick, onClose }: Props) {
  const [query, setQuery] = useState('')
  const items = useMemo(() => itemsForSlot(slot), [slot])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((i) => i.name.toLowerCase().includes(q))
  }, [items, query])

  return (
    <div className="sheet" role="dialog" aria-label={`Choose ${slot}`}>
      <div className="sheet-handle" />
      <div className="sheet-header">
        <div>
          <div className="sheet-kicker">Equipment</div>
          <h2>{slot}</h2>
        </div>
        <button type="button" className="ghost-btn" onClick={onClose}>
          Done
        </button>
      </div>
      <input
        className="search"
        placeholder={`Search ${slot}…`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus
      />
      <button
        type="button"
        className={`item-row unequip ${!equipped ? 'selected' : ''}`}
        onClick={() => onPick(null)}
      >
        <span className="item-thumb empty" />
        <span>Unequip</span>
      </button>
      <div className="item-list">
        {filtered.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`item-row ${equipped?.id === item.id ? 'selected' : ''}`}
            onClick={() => onPick(item)}
          >
            <span className="item-thumb">
              <img
                src={itemIconUrl(item.id)}
                alt=""
                onError={(e) => {
                  e.currentTarget.replaceWith(
                    Object.assign(document.createElement('span'), {
                      className: 'thumb-fallback',
                      textContent: item.name.slice(0, 1),
                    }),
                  )
                }}
              />
            </span>
            <span className="item-meta">
              <span className="item-name">{item.name}</span>
              <span className="item-stats">{summarize(item)}</span>
            </span>
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="empty-list">No items match.</div>
        )}
      </div>
    </div>
  )
}

function summarize(item: Item): string {
  const parts: string[] = []
  const b = item.bonuses
  if (b.strength) parts.push(`Str +${b.strength}`)
  if (b.rangedStrength) parts.push(`RStr +${b.rangedStrength}`)
  if (b.magicDamage) parts.push(`MDmg +${b.magicDamage}%`)
  if (b.stab) parts.push(`Stab +${b.stab}`)
  if (b.slash) parts.push(`Slash +${b.slash}`)
  if (b.crush) parts.push(`Crush +${b.crush}`)
  if (b.ranged) parts.push(`Range +${b.ranged}`)
  if (b.magic) parts.push(`Magic +${b.magic}`)
  if (item.attackSpeed) parts.push(`${item.attackSpeed}t`)
  return parts.slice(0, 3).join(' · ') || 'Cosmetic bonuses'
}
