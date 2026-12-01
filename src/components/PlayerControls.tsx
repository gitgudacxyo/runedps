import {
  MAGIC_PRAYERS,
  MELEE_PRAYERS,
  POTIONS,
  RANGED_PRAYERS,
  type PotionBoost,
  type PrayerOption,
} from '../data/prayers'
import type {
  AttackStyle,
  CombatStyle,
  CombatType,
  PlayerLevels,
} from '../data/types'

interface Props {
  levels: PlayerLevels
  onLevels: (l: PlayerLevels) => void
  combatType: CombatType
  attackStyle: AttackStyle
  onAttackStyle: (s: AttackStyle) => void
  combatStyle: CombatStyle
  onCombatStyle: (s: CombatStyle) => void
  prayer: PrayerOption
  onPrayer: (p: PrayerOption) => void
  potion: PotionBoost
  onPotion: (p: PotionBoost) => void
  onTask: boolean
  onOnTask: (v: boolean) => void
}

export function PlayerControls({
  levels,
  onLevels,
  combatType,
  attackStyle,
  onAttackStyle,
  combatStyle,
  onCombatStyle,
  prayer,
  onPrayer,
  potion,
  onPotion,
  onTask,
  onOnTask,
}: Props) {
  const prayers =
    combatType === 'ranged'
      ? RANGED_PRAYERS
      : combatType === 'magic'
        ? MAGIC_PRAYERS
        : MELEE_PRAYERS

  const styles: AttackStyle[] =
    combatType === 'ranged'
      ? ['ranged']
      : combatType === 'magic'
        ? ['magic']
        : ['stab', 'slash', 'crush']

  const combatStyles: CombatStyle[] =
    combatType === 'ranged'
      ? ['accurate', 'rapid', 'longrange']
      : combatType === 'magic'
        ? ['accurate', 'longrange', 'autocast']
        : ['accurate', 'aggressive', 'controlled', 'defensive']

  return (
    <div className="controls">
      <div className="section-head">
        <h2>Stats & buffs</h2>
        <p>Levels, prayer, potion, and attack style.</p>
      </div>

      <div className="level-grid">
        {(
          [
            ['attack', 'Atk'],
            ['strength', 'Str'],
            ['ranged', 'Range'],
            ['magic', 'Mage'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="level-field">
            <span>{label}</span>
            <input
              type="number"
              min={1}
              max={99}
              value={levels[key]}
              onChange={(e) =>
                onLevels({
                  ...levels,
                  [key]: clamp(Number(e.target.value) || 1),
                })
              }
            />
          </label>
        ))}
      </div>

      <label className="field">
        <span>Attack type</span>
        <div className="seg">
          {styles.map((s) => (
            <button
              key={s}
              type="button"
              className={attackStyle === s ? 'on' : ''}
              onClick={() => onAttackStyle(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </label>

      <label className="field">
        <span>Combat style</span>
        <div className="seg">
          {combatStyles.map((s) => (
            <button
              key={s}
              type="button"
              className={combatStyle === s ? 'on' : ''}
              onClick={() => onCombatStyle(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </label>

      <label className="field">
        <span>Prayer</span>
        <select
          value={prayer.id}
          onChange={(e) => {
            const next = prayers.find((p) => p.id === e.target.value)
            if (next) onPrayer(next)
          }}
        >
          {prayers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Potion</span>
        <select
          value={potion.id}
          onChange={(e) => {
            const next = POTIONS.find((p) => p.id === e.target.value)
            if (next) onPotion(next)
          }}
        >
          {POTIONS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <label className="toggle">
        <input
          type="checkbox"
          checked={onTask}
          onChange={(e) => onOnTask(e.target.checked)}
        />
        <span>On Slayer task</span>
      </label>
    </div>
  )
}

function clamp(n: number) {
  return Math.max(1, Math.min(99, n))
}
