import { ITEMS } from './items'
import type { Loadout } from './types'

function byName(name: string) {
  return ITEMS.find((i) => i.name === name) ?? null
}

function emptyLoadout(): Loadout {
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

export interface GearPreset {
  id: string
  name: string
  loadout: Loadout
}

export const PRESETS: GearPreset[] = [
  {
    id: 'max-melee',
    name: 'Max melee',
    loadout: {
      head: byName('Torva full helm'),
      cape: byName('Infernal cape'),
      neck: byName('Amulet of torture'),
      ammo: null,
      weapon: byName('Abyssal tentacle'),
      body: byName('Torva platebody'),
      shield: byName('Avernic defender'),
      legs: byName('Torva platelegs'),
      hands: byName('Ferocious gloves'),
      feet: byName('Primordial boots'),
      ring: byName('Ultor ring'),
    },
  },
  {
    id: 'bandos-whip',
    name: 'Bandos whip',
    loadout: {
      head: byName('Neitiznot faceguard'),
      cape: byName('Fire cape'),
      neck: byName('Amulet of torture'),
      ammo: null,
      weapon: byName('Abyssal whip'),
      body: byName('Bandos chestplate'),
      shield: byName('Dragon defender'),
      legs: byName('Bandos tassets'),
      hands: byName('Barrows gloves'),
      feet: byName('Primordial boots'),
      ring: byName('Berserker ring (i)'),
    },
  },
  {
    id: 'max-ranged',
    name: 'Max ranged',
    loadout: {
      head: byName('Armadyl helmet'),
      cape: byName("Ava's assembler"),
      neck: byName('Necklace of anguish'),
      ammo: byName('Dragon arrow'),
      weapon: byName('Twisted bow'),
      body: byName('Armadyl chestplate'),
      shield: null,
      legs: byName('Armadyl chainskirt'),
      hands: byName('Zaryte vambraces'),
      feet: byName('Pegasian boots'),
      ring: byName('Archers ring (i)'),
    },
  },
  {
    id: 'bp-void',
    name: 'Void blowpipe',
    loadout: {
      head: byName('Void ranger helm'),
      cape: byName("Ava's assembler"),
      neck: byName('Necklace of anguish'),
      ammo: null,
      weapon: byName('Toxic blowpipe'),
      body: byName('Void knight top'),
      shield: null,
      legs: byName('Void knight robe'),
      hands: byName('Void knight gloves'),
      feet: byName('Pegasian boots'),
      ring: byName('Archers ring (i)'),
    },
  },
  {
    id: 'max-mage',
    name: 'Max mage',
    loadout: {
      head: byName('Ancestral hat'),
      cape: byName('Imbued saradomin cape'),
      neck: byName('Occult necklace'),
      ammo: null,
      weapon: byName("Tumeken's shadow"),
      body: byName('Ancestral robe top'),
      shield: null,
      legs: byName('Ancestral robe bottom'),
      hands: byName('Tormented bracelet'),
      feet: byName('Eternal boots'),
      ring: byName('Seers ring (i)'),
    },
  },
  {
    id: 'empty',
    name: 'Empty',
    loadout: emptyLoadout(),
  },
]
