import { useEffect, useMemo, useRef, useState } from 'react'
import { DpsResults } from './components/DpsResults'
import { EquipmentPanel } from './components/EquipmentPanel'
import { ItemPicker } from './components/ItemPicker'
import { MonsterSelect } from './components/MonsterSelect'
import { PlayerControls } from './components/PlayerControls'
import { MONSTERS } from './data/monsters'
import { PRESETS } from './data/presets'
import {
  MAGIC_PRAYERS,
  MELEE_PRAYERS,
  POTIONS,
  RANGED_PRAYERS,
  type PotionBoost,
  type PrayerOption,
} from './data/prayers'
import type {
  AttackStyle,
  CombatStyle,
  Item,
  Loadout,
  Monster,
  PlayerLevels,
  Slot,
} from './data/types'
import { calculateDps } from './lib/dps'
import './App.css'

type Tab = 'gear' | 'target' | 'dps'

const DEFAULT_LEVELS: PlayerLevels = {
  attack: 99,
  strength: 99,
  defence: 99,
  ranged: 99,
  magic: 99,
  prayer: 99,
  hitpoints: 99,
}

export default function App() {
  const [tab, setTab] = useState<Tab>('gear')
  const [loadout, setLoadout] = useState<Loadout>(PRESETS[0].loadout)
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>('weapon')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [monster, setMonster] = useState<Monster>(
    MONSTERS.find((m) => m.id === 'general-graardor') ?? MONSTERS[0],
  )
  const [levels, setLevels] = useState<PlayerLevels>(DEFAULT_LEVELS)
  const [attackStyle, setAttackStyle] = useState<AttackStyle>('slash')
  const [combatStyle, setCombatStyle] = useState<CombatStyle>('aggressive')
  const [prayer, setPrayer] = useState<PrayerOption>(MELEE_PRAYERS[1])
  const [potion, setPotion] = useState<PotionBoost>(POTIONS[1])
  const [onTask, setOnTask] = useState(false)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [tab])

  // Sync attack style / buffs when weapon combat type changes
  useEffect(() => {
    const type = loadout.weapon?.combatType
    if (type === 'ranged') {
      setAttackStyle('ranged')
      setCombatStyle('rapid')
      setPrayer(RANGED_PRAYERS[1])
      setPotion(POTIONS.find((p) => p.id === 'ranging') ?? POTIONS[0])
    } else if (type === 'magic') {
      setAttackStyle('magic')
      setCombatStyle('accurate')
      setPrayer(MAGIC_PRAYERS[1])
      setPotion(POTIONS.find((p) => p.id === 'saturated-heart') ?? POTIONS[0])
    } else if (type === 'melee') {
      const preferred = loadout.weapon?.styles?.[0] ?? 'slash'
      setAttackStyle(preferred)
      setCombatStyle('aggressive')
      setPrayer(MELEE_PRAYERS[1])
      setPotion(POTIONS[1])
    }
  }, [loadout.weapon])

  const combatType =
    loadout.weapon?.combatType ??
    (attackStyle === 'ranged'
      ? 'ranged'
      : attackStyle === 'magic'
        ? 'magic'
        : 'melee')

  const result = useMemo(
    () =>
      calculateDps({
        levels,
        loadout,
        monster,
        attackStyle,
        combatStyle,
        prayer,
        potion,
        onTask,
      }),
    [
      levels,
      loadout,
      monster,
      attackStyle,
      combatStyle,
      prayer,
      potion,
      onTask,
    ],
  )

  function equip(slot: Slot, item: Item | null) {
    setLoadout((prev) => {
      const next = { ...prev, [slot]: item }
      if (slot === 'weapon' && item?.twoHanded) next.shield = null
      if (slot === 'shield' && next.weapon?.twoHanded) next.weapon = null
      return next
    })
    setPickerOpen(false)
  }

  function openSlot(slot: Slot) {
    setSelectedSlot(slot)
    setPickerOpen(true)
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden />
          <div>
            <div className="brand-name">RuneDPS</div>
            <div className="brand-sub">OSRS gear calculator</div>
          </div>
        </div>
        <div className="top-dps" onClick={() => setTab('dps')}>
          <span>{result.dps.toFixed(2)}</span>
          <small>DPS</small>
        </div>
      </header>

      <main className="main" ref={mainRef}>
        {tab === 'gear' && (
          <section className="pane gear-pane">
            <EquipmentPanel
              loadout={loadout}
              selectedSlot={selectedSlot}
              onSelectSlot={openSlot}
            />

            <div className="preset-row">
              {PRESETS.filter((p) => p.id !== 'empty').map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="preset-btn"
                  onClick={() => setLoadout(p.loadout)}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <PlayerControls
              levels={levels}
              onLevels={setLevels}
              combatType={combatType}
              attackStyle={attackStyle}
              onAttackStyle={setAttackStyle}
              combatStyle={combatStyle}
              onCombatStyle={setCombatStyle}
              prayer={prayer}
              onPrayer={setPrayer}
              potion={potion}
              onPotion={setPotion}
              onTask={onTask}
              onOnTask={setOnTask}
            />
          </section>
        )}

        {tab === 'target' && (
          <section className="pane">
            <MonsterSelect
              selected={monster}
              onSelect={(m) => {
                setMonster(m)
                setTab('dps')
              }}
            />
          </section>
        )}

        {tab === 'dps' && (
          <section className="pane">
            <DpsResults
              result={result}
              monster={monster}
              input={{
                levels,
                loadout,
                attackStyle,
                combatStyle,
                prayer,
                potion,
                onTask,
              }}
              onSelectMonster={setMonster}
            />
            <button
              type="button"
              className="compare-btn"
              onClick={() => setTab('target')}
            >
              Browse all targets
            </button>
          </section>
        )}
      </main>

      <nav className="tabbar">
        <TabBtn id="gear" label="Gear" active={tab} onClick={setTab} />
        <TabBtn id="target" label="Target" active={tab} onClick={setTab} />
        <TabBtn id="dps" label="DPS" active={tab} onClick={setTab} />
      </nav>

      {pickerOpen && selectedSlot && (
        <div className="overlay" onClick={() => setPickerOpen(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            <ItemPicker
              slot={selectedSlot}
              equipped={loadout[selectedSlot]}
              onPick={(item) => equip(selectedSlot, item)}
              onClose={() => setPickerOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

function TabBtn({
  id,
  label,
  active,
  onClick,
}: {
  id: Tab
  label: string
  active: Tab
  onClick: (t: Tab) => void
}) {
  return (
    <button
      type="button"
      className={`tab ${active === id ? 'on' : ''}`}
      onClick={() => onClick(id)}
    >
      {label}
    </button>
  )
}
