export const NODE_TYPES = {
  driftwood: { yieldItem: 'driftwood', label: 'Kayu Apung', verb: 'wrenched', tool: null, edge: false, color: '#8b613d' },
  palmFrond: { yieldItem: 'palmFrond', label: 'Daun Nipah', verb: 'cut', tool: 'stoneKnife', edge: false, color: '#5da75f' },
  stone: { yieldItem: 'stone', label: 'Batu Kali', verb: 'pried', tool: null, edge: false, color: '#9b9b8c' },
  bamboo: { yieldItem: 'bamboo', label: 'Bambu Muda', verb: 'split', tool: 'stoneAxe', edge: false, color: '#70a84f' },
  reedFiber: { yieldItem: 'reedFiber', label: 'Serat Gelagah', verb: 'pulled', tool: null, edge: false, color: '#c2aa5f' },
  rattan: { yieldItem: 'rattan', label: 'Rotan Liar', verb: 'unwound', tool: 'stoneKnife', edge: false, color: '#9a7d45' },
  scrap: { yieldItem: 'scrap', label: 'Besi Bangkai', verb: 'hammered', tool: 'stoneAxe', edge: false, color: '#7f9296' },
  resin: { yieldItem: 'resin', label: 'Getah Damar', verb: 'tapped', tool: 'stoneKnife', edge: false, color: '#d69b42' },
  coconut: { yieldItem: 'coconut', label: 'Kelapa Muda', verb: 'shook down', tool: null, edge: false, color: '#7e683d' },
  taro: { yieldItem: 'taro', label: 'Ubi Rawa', verb: 'dug', tool: 'stoneKnife', edge: false, color: '#688f55' },
  shellfish: { yieldItem: 'shellfish', label: 'Kerang Lumpur', verb: 'gathered', tool: null, edge: true, color: '#c9bc91' },
  fishShoal: { yieldItem: 'rawFish', label: 'Ikan Karang', verb: 'speared', tool: 'rattanRod', edge: true, color: '#77c7c7' },
  prawnPool: { yieldItem: 'prawn', label: 'Udang Lumpur', verb: 'netted', tool: 'mangroveTrap', edge: true, color: '#d48b72' },
  crabBurrow: { yieldItem: 'crabMeat', label: 'Kepiting Bakau', verb: 'trapped', tool: 'mangroveTrap', edge: false, color: '#c7654d' },
};

export const TOOL_BONUS = {
  stoneKnife: 1,
  stoneAxe: 1,
  bambooSpear: 1,
  rattanRod: 2,
  wreckMachete: 2,
  mangroveTrap: 2,
};

export const EDIBLE_ITEMS = [
  'coconut', 'taro', 'shellfish', 'rawFish', 'prawn', 'crabMeat', 'boarMeat', 'cleanWater',
  'pepesFish', 'grilledPrawn', 'coconutSoup', 'roastTaro', 'crabSatay',
];
