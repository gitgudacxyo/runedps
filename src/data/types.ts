export type AttackStyle =
  | 'stab'
  | 'slash'
  | 'crush'
  | 'ranged'
  | 'magic'

export type CombatStyle =
  | 'accurate'
  | 'aggressive'
  | 'controlled'
  | 'defensive'
  | 'rapid'
  | 'longrange'
  | 'autocast'

export type Slot =
  | 'head'
  | 'cape'
  | 'neck'
  | 'ammo'
  | 'weapon'
  | 'body'
  | 'shield'
  | 'legs'
  | 'hands'
  | 'feet'
  | 'ring'

export type CombatType = 'melee' | 'ranged' | 'magic'

export interface Bonuses {
  stab: number
  slash: number
  crush: number
  magic: number
  ranged: number
  stabDef: number
  slashDef: number
  crushDef: number
  magicDef: number
  rangedDef: number
  strength: number
  rangedStrength: number
  magicDamage: number
  prayer: number
}

export interface Item {
  id: number
  name: string
  slot: Slot
  twoHanded?: boolean
  attackSpeed?: number // ticks; weapons only
  combatType?: CombatType
  styles?: AttackStyle[]
  bonuses: Partial<Bonuses>
  tags?: string[]
}

export interface Monster {
  id: string
  name: string
  category: 'boss' | 'slayer' | 'training' | 'raid'
  hitpoints: number
  defence: number
  magicLevel?: number
  stabDef: number
  slashDef: number
  crushDef: number
  magicDef: number
  rangedDef: number
  undead?: boolean
  size?: number
}

export interface PlayerLevels {
  attack: number
  strength: number
  defence: number
  ranged: number
  magic: number
  prayer: number
  hitpoints: number
}

export interface Loadout {
  head: Item | null
  cape: Item | null
  neck: Item | null
  ammo: Item | null
  weapon: Item | null
  body: Item | null
  shield: Item | null
  legs: Item | null
  hands: Item | null
  feet: Item | null
  ring: Item | null
}

export const EMPTY_BONUSES: Bonuses = {
  stab: 0,
  slash: 0,
  crush: 0,
  magic: 0,
  ranged: 0,
  stabDef: 0,
  slashDef: 0,
  crushDef: 0,
  magicDef: 0,
  rangedDef: 0,
  strength: 0,
  rangedStrength: 0,
  magicDamage: 0,
  prayer: 0,
}

export const SLOT_ORDER: Slot[] = [
  'head',
  'cape',
  'neck',
  'ammo',
  'weapon',
  'body',
  'shield',
  'legs',
  'hands',
  'feet',
  'ring',
]
