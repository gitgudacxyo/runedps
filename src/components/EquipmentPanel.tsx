import { useState } from 'react'
import { itemIconUrl } from '../data/items'
import type { Item, Loadout, Slot } from '../data/types'

const SLOT_LAYOUT: { slot: Slot | null; label: string }[][] = [
  [
    { slot: null, label: '' },
    { slot: 'head', label: 'Head' },
    { slot: null, label: '' },
  ],
  [
    { slot: 'cape', label: 'Cape' },
    { slot: 'neck', label: 'Neck' },
    { slot: 'ammo', label: 'Ammo' },
  ],
  [
    { slot: 'weapon', label: 'Weapon' },
    { slot: 'body', label: 'Body' },
    { slot: 'shield', label: 'Shield' },
  ],
  [
    { slot: null, label: '' },
    { slot: 'legs', label: 'Legs' },
    { slot: null, label: '' },
  ],
  [
    { slot: 'hands', label: 'Hands' },
    { slot: 'feet', label: 'Feet' },
    { slot: 'ring', label: 'Ring' },
  ],
]

interface Props {
  loadout: Loadout
  selectedSlot: Slot | null
  onSelectSlot: (slot: Slot) => void
}

export function EquipmentPanel({ loadout, selectedSlot, onSelectSlot }: Props) {
  return (
    <div className="equip-panel">
      <div className="equip-title">Worn Equipment</div>
      <div className="equip-grid">
        {SLOT_LAYOUT.map((row, ri) => (
          <div className="equip-row" key={ri}>
            {row.map((cell, ci) => {
              if (!cell.slot) {
                return <div className="equip-slot spacer" key={`${ri}-${ci}`} />
              }
              const item = loadout[cell.slot]
              const active = selectedSlot === cell.slot
              return (
                <button
                  type="button"
                  key={cell.slot}
                  className={`equip-slot ${active ? 'active' : ''} ${item ? 'filled' : ''}`}
                  onClick={() => onSelectSlot(cell.slot!)}
                  aria-label={item ? item.name : cell.label}
                >
                  {item ? (
                    <ItemIcon item={item} />
                  ) : (
                    <span className="slot-ghost">{cell.label}</span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <div className="equip-selected-name">
        {selectedSlot
          ? (loadout[selectedSlot]?.name ?? `Select ${selectedSlot}`)
          : 'Tap a slot'}
      </div>
    </div>
  )
}

function ItemIcon({ item }: { item: Item }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return <span className="slot-ghost">{item.name.slice(0, 2)}</span>
  }
  return (
    <img
      src={itemIconUrl(item.id)}
      alt={item.name}
      className="item-icon"
      draggable={false}
      onError={() => setFailed(true)}
    />
  )
}
