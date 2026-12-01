export interface PrayerOption {
  id: string
  name: string
  attack: number
  strength: number
  rangedAttack: number
  rangedStrength: number
  magic: number
}

export const MELEE_PRAYERS: PrayerOption[] = [
  { id: 'none', name: 'None', attack: 1, strength: 1, rangedAttack: 1, rangedStrength: 1, magic: 1 },
  { id: 'piety', name: 'Piety', attack: 1.2, strength: 1.23, rangedAttack: 1, rangedStrength: 1, magic: 1 },
  { id: 'chivalry', name: 'Chivalry', attack: 1.15, strength: 1.18, rangedAttack: 1, rangedStrength: 1, magic: 1 },
  { id: 'ultimate-strength', name: 'Ultimate Strength', attack: 1, strength: 1.15, rangedAttack: 1, rangedStrength: 1, magic: 1 },
  { id: 'incredible-reflexes', name: 'Incredible Reflexes', attack: 1.15, strength: 1, rangedAttack: 1, rangedStrength: 1, magic: 1 },
]

export const RANGED_PRAYERS: PrayerOption[] = [
  { id: 'none', name: 'None', attack: 1, strength: 1, rangedAttack: 1, rangedStrength: 1, magic: 1 },
  { id: 'rigour', name: 'Rigour', attack: 1, strength: 1, rangedAttack: 1.2, rangedStrength: 1.23, magic: 1 },
  { id: 'eagle-eye', name: 'Eagle Eye', attack: 1, strength: 1, rangedAttack: 1.15, rangedStrength: 1.15, magic: 1 },
  { id: 'hawk-eye', name: 'Hawk Eye', attack: 1, strength: 1, rangedAttack: 1.1, rangedStrength: 1.1, magic: 1 },
]

export const MAGIC_PRAYERS: PrayerOption[] = [
  { id: 'none', name: 'None', attack: 1, strength: 1, rangedAttack: 1, rangedStrength: 1, magic: 1 },
  { id: 'augury', name: 'Augury', attack: 1, strength: 1, rangedAttack: 1, rangedStrength: 1, magic: 1.25 },
  { id: 'mystic-might', name: 'Mystic Might', attack: 1, strength: 1, rangedAttack: 1, rangedStrength: 1, magic: 1.15 },
  { id: 'mystic-lore', name: 'Mystic Lore', attack: 1, strength: 1, rangedAttack: 1, rangedStrength: 1, magic: 1.1 },
]

export interface PotionBoost {
  id: string
  name: string
  /** flat + percent of level, applied as floor(level * pct) + flat */
  attack?: { flat: number; pct: number }
  strength?: { flat: number; pct: number }
  ranged?: { flat: number; pct: number }
  magic?: { flat: number; pct: number }
}

export const POTIONS: PotionBoost[] = [
  { id: 'none', name: 'None' },
  {
    id: 'super-combat',
    name: 'Super combat',
    attack: { flat: 5, pct: 0.15 },
    strength: { flat: 5, pct: 0.15 },
  },
  {
    id: 'super-attack-strength',
    name: 'Super att + str',
    attack: { flat: 5, pct: 0.15 },
    strength: { flat: 5, pct: 0.15 },
  },
  {
    id: 'ranging',
    name: 'Ranging potion',
    ranged: { flat: 4, pct: 0.1 },
  },
  {
    id: 'bastion',
    name: 'Bastion potion',
    ranged: { flat: 4, pct: 0.1 },
  },
  {
    id: 'divine-ranging',
    name: 'Divine ranging',
    ranged: { flat: 4, pct: 0.1 },
  },
  {
    id: 'imbued-heart',
    name: 'Imbued heart',
    magic: { flat: 1, pct: 0.1 },
  },
  {
    id: 'saturated-heart',
    name: 'Saturated heart',
    magic: { flat: 4, pct: 0.1 },
  },
  {
    id: 'overload',
    name: 'Overload (NMZ)',
    attack: { flat: 5, pct: 0.15 },
    strength: { flat: 5, pct: 0.15 },
    ranged: { flat: 5, pct: 0.15 },
    magic: { flat: 5, pct: 0.15 },
  },
]

export function applyBoost(
  level: number,
  boost?: { flat: number; pct: number },
): number {
  if (!boost) return level
  return level + boost.flat + Math.floor(level * boost.pct)
}
