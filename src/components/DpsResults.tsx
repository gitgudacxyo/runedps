import type { CalcInput, DpsResult } from '../lib/dps'
import { calculateDps } from '../lib/dps'
import { MONSTERS } from '../data/monsters'
import type { Bonuses, Monster } from '../data/types'

interface Props {
  result: DpsResult
  monster: Monster
  input: Omit<CalcInput, 'monster'>
  onSelectMonster: (m: Monster) => void
}

const COMPARE_IDS = [
  'general-graardor',
  'vorkath',
  'zulrah',
  'corporeal-beast',
  'vardorvis',
  'abyssal-demon',
  'combat-dummy',
]

export function DpsResults({ result, monster, input, onSelectMonster }: Props) {
  const comparisons = COMPARE_IDS.map((id) => {
    const m = MONSTERS.find((x) => x.id === id)!
    const r = calculateDps({ ...input, monster: m })
    return { monster: m, dps: r.dps, accuracy: r.accuracy, maxHit: r.maxHit }
  }).sort((a, b) => b.dps - a.dps)

  return (
    <div className="results">
      <div className="section-head">
        <h2>DPS</h2>
        <p>
          vs <strong>{monster.name}</strong>
        </p>
      </div>

      <div className="hero-stat">
        <div className="hero-value">{result.dps.toFixed(2)}</div>
        <div className="hero-label">damage / second</div>
      </div>

      <div className="stat-grid">
        <Stat label="Max hit" value={String(result.maxHit)} />
        <Stat
          label="Accuracy"
          value={`${(result.accuracy * 100).toFixed(1)}%`}
        />
        <Stat label="Avg hit" value={result.averageHit.toFixed(2)} />
        <Stat
          label="TTK"
          value={result.ttk != null ? formatSeconds(result.ttk) : '—'}
        />
        <Stat
          label="Speed"
          value={`${result.attackSpeedTicks}t (${result.attackSpeedSeconds.toFixed(1)}s)`}
        />
        <Stat label="Style" value={result.combatType} />
      </div>

      <div className="bonus-block">
        <div className="bonus-title">Quick compare</div>
        <div className="compare-list">
          {comparisons.map((c) => (
            <button
              type="button"
              key={c.monster.id}
              className={`compare-row ${c.monster.id === monster.id ? 'on' : ''}`}
              onClick={() => onSelectMonster(c.monster)}
            >
              <span>{c.monster.name}</span>
              <span className="compare-dps">{c.dps.toFixed(2)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="bonus-block" style={{ marginTop: 12 }}>
        <div className="bonus-title">Equipment bonuses</div>
        <BonusTable bonuses={result.bonuses} />
      </div>

      {result.notes.length > 0 && (
        <ul className="notes">
          {result.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  )
}

function BonusTable({ bonuses }: { bonuses: Bonuses }) {
  return (
    <div className="bonus-table">
      <div className="bonus-col">
        <div className="bonus-h">Attack</div>
        <Row n="Stab" v={bonuses.stab} />
        <Row n="Slash" v={bonuses.slash} />
        <Row n="Crush" v={bonuses.crush} />
        <Row n="Magic" v={bonuses.magic} />
        <Row n="Range" v={bonuses.ranged} />
      </div>
      <div className="bonus-col">
        <div className="bonus-h">Other</div>
        <Row n="Strength" v={bonuses.strength} />
        <Row n="Ranged str" v={bonuses.rangedStrength} />
        <Row n="Magic dmg" v={bonuses.magicDamage} suffix="%" />
        <Row n="Prayer" v={bonuses.prayer} />
      </div>
    </div>
  )
}

function Row({
  n,
  v,
  suffix = '',
}: {
  n: string
  v: number
  suffix?: string
}) {
  const sign = v > 0 ? '+' : ''
  return (
    <div className="bonus-row">
      <span>{n}</span>
      <span className={v > 0 ? 'pos' : v < 0 ? 'neg' : ''}>
        {sign}
        {v}
        {suffix}
      </span>
    </div>
  )
}

function formatSeconds(s: number) {
  if (s < 60) return `${s.toFixed(1)}s`
  const m = Math.floor(s / 60)
  const rem = s - m * 60
  return `${m}m ${rem.toFixed(0)}s`
}
