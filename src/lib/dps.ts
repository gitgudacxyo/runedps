import { applyBoost, type PotionBoost, type PrayerOption } from '../data/prayers'
import {
  EMPTY_BONUSES,
  type AttackStyle,
  type Bonuses,
  type CombatStyle,
  type CombatType,
  type Item,
  type Loadout,
  type Monster,
  type PlayerLevels,
} from '../data/types'

export interface CalcInput {
  levels: PlayerLevels
  loadout: Loadout
  monster: Monster
  attackStyle: AttackStyle
  combatStyle: CombatStyle
  prayer: PrayerOption
  potion: PotionBoost
  onTask: boolean
}

export interface DpsResult {
  combatType: CombatType
  maxHit: number
  accuracy: number
  attackRoll: number
  defenceRoll: number
  averageHit: number
  dps: number
  ttk: number | null
  attackSpeedTicks: number
  attackSpeedSeconds: number
  bonuses: Bonuses
  gearBonus: number
  notes: string[]
}

function sumBonuses(loadout: Loadout): Bonuses {
  const total = { ...EMPTY_BONUSES }
  for (const item of Object.values(loadout)) {
    if (!item) continue
    for (const key of Object.keys(EMPTY_BONUSES) as (keyof Bonuses)[]) {
      total[key] += item.bonuses[key] ?? 0
    }
  }
  return total
}

function hasTag(loadout: Loadout, tag: string): boolean {
  return Object.values(loadout).some((i) => i?.tags?.includes(tag))
}

function isVoidSet(loadout: Loadout, type: 'melee' | 'ranged' | 'magic'): boolean {
  const helm =
    type === 'melee'
      ? hasTag(loadout, 'void-melee')
      : type === 'ranged'
        ? hasTag(loadout, 'void-ranged')
        : hasTag(loadout, 'void-magic')
  return (
    helm &&
    hasTag(loadout, 'void') &&
    !!loadout.body &&
    !!loadout.legs &&
    !!loadout.hands
  )
}

function styleBonusAttack(combatType: CombatType, combatStyle: CombatStyle): number {
  if (combatType === 'melee') {
    if (combatStyle === 'accurate') return 3
    if (combatStyle === 'controlled') return 1
    return 0
  }
  if (combatType === 'ranged') {
    if (combatStyle === 'accurate') return 3
    return 0
  }
  // magic: accurate +3 for powered staves / casting
  if (combatStyle === 'accurate' || combatStyle === 'autocast') return 3
  return 0
}

function styleBonusStrength(combatType: CombatType, combatStyle: CombatStyle): number {
  if (combatType === 'melee') {
    if (combatStyle === 'aggressive') return 3
    if (combatStyle === 'controlled') return 1
    return 0
  }
  if (combatType === 'ranged') {
    // Accurate also boosts ranged strength in effective level calc (same Atk Style)
    if (combatStyle === 'accurate') return 3
    return 0
  }
  return 0
}

function attackSpeedTicks(
  weapon: Item | null,
  combatType: CombatType,
  combatStyle: CombatStyle,
): number {
  let ticks = weapon?.attackSpeed ?? 4
  if (combatType === 'ranged' && combatStyle === 'rapid') {
    ticks = Math.max(1, ticks - 1)
  }
  if (combatType === 'magic' && !weapon?.tags?.includes('trident') && !weapon?.tags?.includes('tumeken')) {
    // Standard spell speed if not a powered staff; powered staves keep their speed
    if (weapon?.combatType !== 'magic') ticks = 5
  }
  return ticks
}

function hitChance(attackRoll: number, defenceRoll: number): number {
  if (attackRoll > defenceRoll) {
    return 1 - (defenceRoll + 2) / (2 * (attackRoll + 1))
  }
  return attackRoll / (2 * (defenceRoll + 1))
}

function twistedBowModifiers(magicLevel: number): { accuracy: number; damage: number } {
  const magic = Math.max(0, Math.min(250, magicLevel))
  const accuracy =
    140 +
    Math.floor((3 * magic) / 10) -
    Math.floor(Math.pow(Math.floor((3 * magic) / 10) - 100, 2) / 100)
  const damage =
    250 +
    Math.floor((magic * 3) / 10) -
    Math.floor(Math.pow(Math.floor((3 * magic) / 10) - 140, 2) / 100)
  return {
    accuracy: Math.min(140, accuracy) / 100,
    damage: Math.min(250, damage) / 100,
  }
}

function gearBonusMultiplier(
  loadout: Loadout,
  monster: Monster,
  onTask: boolean,
  combatType: CombatType,
): { bonus: number; notes: string[] } {
  const notes: string[] = []
  let bonus = 1

  const salveEi = hasTag(loadout, 'salve-ei')
  const salveI = hasTag(loadout, 'salve-i')
  const slayer = hasTag(loadout, 'slayer')

  if (monster.undead && (salveEi || salveI)) {
    bonus = salveEi ? 1.2 : 7 / 6
    notes.push(salveEi ? 'Salve (ei) vs undead' : 'Salve (i) vs undead')
  } else if (onTask && slayer) {
    if (combatType === 'melee') {
      bonus = 7 / 6
      notes.push('Slayer helm on task (melee)')
    } else {
      bonus = 1.15
      notes.push('Slayer helm (i) on task')
    }
  }

  if (hasTag(loadout, 'dragon-hunter')) {
    const name = monster.name.toLowerCase()
    if (
      name.includes('dragon') ||
      name.includes('vorkath') ||
      name.includes('hydra') ||
      name.includes('wyvern') ||
      name.includes('drake') ||
      name.includes('guardians')
    ) {
      bonus *= combatType === 'ranged' ? 1.3 : 1.2
      notes.push('Dragon hunter bonus')
    }
  }

  if (hasTag(loadout, 'inquisitor') && combatType === 'melee') {
    const pieces = [loadout.head, loadout.body, loadout.legs].filter((i) =>
      i?.tags?.includes('inquisitor'),
    ).length
    // Mace itself isn't tagged inquisitor armour; armour pieces give 0.5% each, set +1% more historically
    // Simplified: +2.5% per piece when using crush (approx common calc)
    if (pieces > 0) {
      const multi = 1 + pieces * 0.005
      bonus *= multi
      notes.push(`Inquisitor armour x${pieces}`)
    }
  }

  return { bonus, notes }
}

function monsterDefenceBonus(monster: Monster, style: AttackStyle): number {
  switch (style) {
    case 'stab':
      return monster.stabDef
    case 'slash':
      return monster.slashDef
    case 'crush':
      return monster.crushDef
    case 'ranged':
      return monster.rangedDef
    case 'magic':
      return monster.magicDef
  }
}

function equipmentAttackBonus(bonuses: Bonuses, style: AttackStyle): number {
  switch (style) {
    case 'stab':
      return bonuses.stab
    case 'slash':
      return bonuses.slash
    case 'crush':
      return bonuses.crush
    case 'ranged':
      return bonuses.ranged
    case 'magic':
      return bonuses.magic
  }
}

export function calculateDps(input: CalcInput): DpsResult {
  const { levels, loadout, monster, attackStyle, combatStyle, prayer, potion, onTask } =
    input
  const notes: string[] = []
  const weapon = loadout.weapon
  const combatType: CombatType =
    weapon?.combatType ??
    (attackStyle === 'ranged' ? 'ranged' : attackStyle === 'magic' ? 'magic' : 'melee')

  let bonuses = sumBonuses(loadout)

  // Tumeken's shadow triples magic attack / magic damage from gear
  if (hasTag(loadout, 'tumeken')) {
    bonuses = {
      ...bonuses,
      magic: bonuses.magic * 3,
      magicDamage: Math.min(100, bonuses.magicDamage * 3),
    }
    notes.push("Tumeken's shadow triples magic bonuses")
  }

  const { bonus: gearBonus, notes: gearNotes } = gearBonusMultiplier(
    loadout,
    monster,
    onTask,
    combatType,
  )
  notes.push(...gearNotes)

  let tbowAcc = 1
  let tbowDmg = 1
  if (hasTag(loadout, 'twisted-bow')) {
    const mods = twistedBowModifiers(monster.magicLevel ?? monster.defence)
    tbowAcc = mods.accuracy
    tbowDmg = mods.damage
    notes.push(`Twisted bow vs mage ${monster.magicLevel ?? monster.defence}`)
  }

  const ticks = attackSpeedTicks(weapon, combatType, combatStyle)
  const seconds = ticks * 0.6

  let maxHit = 0
  let attackRoll = 0

  if (combatType === 'melee') {
    const strLevel = applyBoost(levels.strength, potion.strength)
    const atkLevel = applyBoost(levels.attack, potion.attack)
    let effStr =
      Math.floor(strLevel * prayer.strength) +
      styleBonusStrength('melee', combatStyle) +
      8
    let effAtk =
      Math.floor(atkLevel * prayer.attack) +
      styleBonusAttack('melee', combatStyle) +
      8

    if (isVoidSet(loadout, 'melee')) {
      effStr = Math.floor(effStr * 1.1)
      effAtk = Math.floor(effAtk * 1.1)
      notes.push('Void melee')
    }

    maxHit = Math.floor(
      (0.5 + (effStr * (bonuses.strength + 64)) / 640) * gearBonus,
    )
    attackRoll = Math.floor(
      effAtk * (equipmentAttackBonus(bonuses, attackStyle) + 64) * gearBonus,
    )
  } else if (combatType === 'ranged') {
    const rngLevel = applyBoost(levels.ranged, potion.ranged)
    let effStr =
      Math.floor(rngLevel * prayer.rangedStrength) +
      styleBonusStrength('ranged', combatStyle) +
      8
    let effAtk =
      Math.floor(rngLevel * prayer.rangedAttack) +
      styleBonusAttack('ranged', combatStyle) +
      8

    if (isVoidSet(loadout, 'ranged')) {
      effStr = Math.floor(effStr * 1.125)
      effAtk = Math.floor(effAtk * 1.1)
      notes.push('Elite void ranged (approx)')
    }

    maxHit = Math.floor(
      (0.5 + (effStr * (bonuses.rangedStrength + 64)) / 640) *
        gearBonus *
        tbowDmg,
    )
    attackRoll = Math.floor(
      effAtk * (bonuses.ranged + 64) * gearBonus * tbowAcc,
    )
  } else {
    // Magic — powered staff / trident style
    const magLevel = applyBoost(levels.magic, potion.magic)
    let effMagic =
      Math.floor(magLevel * prayer.magic) +
      styleBonusAttack('magic', combatStyle) +
      8

    if (isVoidSet(loadout, 'magic')) {
      effMagic = Math.floor(effMagic * 1.45)
      notes.push('Elite void mage (approx)')
    }

    const magicDmg = 1 + bonuses.magicDamage / 100

    if (weapon?.tags?.includes('trident')) {
      // Trident: floor(magic/3 - 5) then magic damage %
      const base = Math.floor(magLevel / 3) - 5
      maxHit = Math.floor(base * magicDmg * gearBonus)
      if (weapon.tags.includes('toxic')) {
        // swamp trident is slightly stronger base: floor(magic/3) - 2? Actually swamp is magic/3 - 2? Wiki: seas floor(magic/3)-5, swamp floor(magic/3)-2
        const swampBase = Math.floor(magLevel / 3) - 2
        maxHit = Math.floor(swampBase * magicDmg * gearBonus)
      }
    } else if (weapon?.tags?.includes('tumeken')) {
      // Shadow uses standard magic max hit with spell; approximate as powered staff formula using magic level
      const base = Math.floor(magLevel / 3) + 1
      maxHit = Math.floor(base * magicDmg * gearBonus)
      notes.push('Shadow max hit approximated (powered staff)')
    } else {
      // Generic powered / spell approx
      const base = Math.floor(magLevel / 3) - 1
      maxHit = Math.floor(Math.max(0, base) * magicDmg * gearBonus)
    }

    attackRoll = Math.floor(effMagic * (bonuses.magic + 64) * gearBonus)
  }

  // Fang: rolls accuracy twice (approx accuracy = 1 - miss^2)
  const defenceBonus = monsterDefenceBonus(monster, attackStyle)
  const defenceRoll = (monster.defence + 9) * (defenceBonus + 64)

  let accuracy = hitChance(attackRoll, defenceRoll)
  if (hasTag(loadout, 'fang') && combatType === 'melee') {
    const miss = 1 - accuracy
    accuracy = 1 - miss * miss
    notes.push("Osmumten's fang double accuracy roll")
  }

  // Scythe: hits multiple times on large NPCs — approx 2–3 hits
  let hitMultiplier = 1
  if (hasTag(loadout, 'scythe') && (monster.size ?? 1) >= 3) {
    hitMultiplier = monster.size! >= 5 ? 3 : 2
    notes.push(`Scythe multi-hit x${hitMultiplier}`)
  }

  const avgPerSuccessful =
    maxHit <= 0 ? 0 : (maxHit * (maxHit + 2)) / (2 * (maxHit + 1))
  // Wiki uses Hit Chance * (maxHit/2 + 1/(maxHit+1)) which equals the above for 0->1 remap

  const averageHit = accuracy * avgPerSuccessful * hitMultiplier
  const dps = seconds > 0 ? averageHit / seconds : 0
  const expectedAttacks =
    averageHit > 0 ? Math.ceil(monster.hitpoints / averageHit) : null
  const ttkSeconds =
    expectedAttacks != null ? expectedAttacks * seconds : null

  return {
    combatType,
    maxHit: maxHit * hitMultiplier,
    accuracy,
    attackRoll,
    defenceRoll,
    averageHit,
    dps,
    ttk: ttkSeconds,
    attackSpeedTicks: ticks,
    attackSpeedSeconds: seconds,
    bonuses,
    gearBonus: gearBonus * tbowDmg,
    notes,
  }
}

export function emptyLoadout(): Loadout {
  return {
    head: null,
    cape: null,
    neck: null,
    ammo: null,
    weapon: null,
    body: null,
    shield: null,
    legs: null,
    hands: null,
    feet: null,
    ring: null,
  }
}
