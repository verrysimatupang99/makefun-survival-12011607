export const ITEMS = {
  driftwood: { name: 'Kayu Apung', english: 'driftwood', short: 'KA', icon: 'wood', kind: 'resource' },
  palmFrond: { name: 'Daun Nipah', english: 'palm frond', short: 'DN', icon: 'leaf', kind: 'resource' },
  stone: { name: 'Batu Kali', english: 'river stone', short: 'BT', icon: 'stone', kind: 'resource' },
  bamboo: { name: 'Bambu Muda', english: 'green bamboo', short: 'BM', icon: 'bamboo', kind: 'resource' },
  reedFiber: { name: 'Serat Gelagah', english: 'reed fiber', short: 'SG', icon: 'fiber', kind: 'resource' },
  rattan: { name: 'Rotan Liar', english: 'wild rattan', short: 'RT', icon: 'vine', kind: 'resource' },
  scrap: { name: 'Besi Bangkai', english: 'wreck iron', short: 'BB', icon: 'scrap', kind: 'resource' },
  resin: { name: 'Getah Damar', english: 'damar resin', short: 'GD', icon: 'resin', kind: 'resource' },
  coconut: { name: 'Kelapa Muda', english: 'green coconut', short: 'KL', icon: 'coconut', kind: 'food', consume: { hunger: 10, hydration: 16 } },
  taro: { name: 'Ubi Rawa', english: 'marsh taro', short: 'UB', icon: 'taro', kind: 'food', consume: { hunger: 7 } },
  shellfish: { name: 'Kerang Lumpur', english: 'mud shellfish', short: 'KR', icon: 'shell', kind: 'food', consume: { hunger: 5 } },
  rawFish: { name: 'Ikan Karang', english: 'reef fish', short: 'IK', icon: 'fish', kind: 'food', consume: { hunger: 6 } },
  prawn: { name: 'Udang Lumpur', english: 'mud prawn', short: 'UD', icon: 'prawn', kind: 'food', consume: { hunger: 4 } },
  crabMeat: { name: 'Daging Kepiting', english: 'crab meat', short: 'DK', icon: 'crab', kind: 'food', consume: { hunger: 6 } },
  boarMeat: { name: 'Daging Babi', english: 'boar meat', short: 'DB', icon: 'meat', kind: 'food', consume: { hunger: 7 } },
  cleanWater: { name: 'Air Tadah', english: 'caught rainwater', short: 'AT', icon: 'water', kind: 'drink', consume: { hydration: 34 } },
  feather: { name: 'Bulu Kuntul', english: 'egret feather', short: 'BK', icon: 'feather', kind: 'resource' },
  shellShard: { name: 'Cangkang', english: 'shell shard', short: 'CK', icon: 'shard', kind: 'resource' },

  stoneKnife: { name: 'Pisau Batu', english: 'stone knife', short: 'PS', icon: 'knife', kind: 'tool' },
  stoneAxe: { name: 'Kapak Batu', english: 'stone axe', short: 'KP', icon: 'axe', kind: 'tool' },
  bambooSpear: { name: 'Tombak Bambu', english: 'bamboo spear', short: 'TB', icon: 'spear', kind: 'tool' },
  rattanRod: { name: 'Joran Rotan', english: 'rattan rod', short: 'JR', icon: 'rod', kind: 'tool' },
  wreckMachete: { name: 'Parang Bangkai', english: 'wreck machete', short: 'PB', icon: 'machete', kind: 'tool' },
  mangroveTrap: { name: 'Perangkap Bakau', english: 'mangrove trap', short: 'PT', icon: 'trap', kind: 'tool' },
  signalMirror: { name: 'Cermin Suar', english: 'signal mirror', short: 'CS', icon: 'mirror', kind: 'tool' },

  campfire: { name: 'Api Unggun', english: 'campfire', short: 'AU', icon: 'fire', kind: 'camp' },
  leafShelter: { name: 'Pondok Daun', english: 'leaf shelter', short: 'PD', icon: 'shelter', kind: 'camp' },
  rainCatcher: { name: 'Tadah Hujan', english: 'rain catcher', short: 'TH', icon: 'catcher', kind: 'camp' },
  dryingRack: { name: 'Para-para', english: 'drying rack', short: 'PP', icon: 'rack', kind: 'camp' },
  rescueRaft: { name: 'Sampan Rakit', english: 'rescue raft', short: 'SR', icon: 'raft', kind: 'camp' },
  signalPyre: { name: 'Tugu Suar', english: 'signal pyre', short: 'TS', icon: 'beacon', kind: 'camp' },

  pepesFish: { name: 'Pepes Ikan', english: 'leaf-wrapped fish', short: 'PI', icon: 'mealFish', kind: 'meal', consume: { hunger: 34, warmth: 12, hp: 4 } },
  grilledPrawn: { name: 'Udang Bakar', english: 'charred prawns', short: 'UBK', icon: 'mealPrawn', kind: 'meal', consume: { hunger: 26, warmth: 10, stamina: 12 } },
  coconutSoup: { name: 'Sup Kelapa', english: 'coconut shellfish soup', short: 'SK', icon: 'soup', kind: 'meal', consume: { hunger: 24, hydration: 24, warmth: 14 } },
  roastTaro: { name: 'Ubi Panggang', english: 'ash-roast taro', short: 'UP', icon: 'roast', kind: 'meal', consume: { hunger: 31, warmth: 9 } },
  crabSatay: { name: 'Sate Kepiting', english: 'crab satay', short: 'SA', icon: 'satay', kind: 'meal', consume: { hunger: 29, hp: 6, warmth: 8 } },
};

export const HOTBAR_ORDER = [
  'driftwood', 'palmFrond', 'stone', 'bamboo', 'reedFiber', 'rattan', 'scrap', 'resin', 'coconut', 'cleanWater',
  'taro', 'shellfish', 'rawFish', 'prawn', 'crabMeat', 'boarMeat', 'pepesFish', 'grilledPrawn', 'coconutSoup', 'roastTaro', 'crabSatay',
];

export function itemName(id) {
  return ITEMS[id]?.name ?? id;
}
