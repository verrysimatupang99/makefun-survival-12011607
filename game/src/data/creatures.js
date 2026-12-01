export const CREATURES = {
  boar: {
    id: 'boar', name: 'Babi Hutan', english: 'forest boar', temperament: 'hostile', habitat: 'land', hp: 52, damage: 13, speed: 92, aggro: 155,
    tell: 'paws twice, then a straight tusk charge', drops: { boarMeat: 2 }, color: '#5b3c31', size: 24,
  },
  crocodile: {
    id: 'crocodile', name: 'Buaya Muara', english: 'estuarine crocodile', temperament: 'apex', habitat: 'shallow', hp: 92, damage: 24, speed: 76, aggro: 185,
    tell: 'eyes surface, a red wake opens, then the lunge', drops: { boarMeat: 1, shellShard: 1 }, color: '#375d42', size: 38,
  },
  monitor: {
    id: 'monitor', name: 'Biawak Lumpur', english: 'mud monitor', temperament: 'wary', habitat: 'land', hp: 34, damage: 8, speed: 72, aggro: 105,
    tell: 'tail lashes before a sideways bite', drops: { boarMeat: 1 }, color: '#4f513b', size: 25,
  },
  crab: {
    id: 'crab', name: 'Kepiting Bakau', english: 'mangrove crab', temperament: 'defensive', habitat: 'shore', hp: 14, damage: 4, speed: 48, aggro: 54,
    tell: 'claws rise in a red little gate', drops: { crabMeat: 1 }, color: '#bd5d43', size: 14,
  },
  prawn: {
    id: 'prawn', name: 'Udang Lumpur', english: 'mud prawn', temperament: 'skittish', habitat: 'shallow', hp: 7, damage: 0, speed: 58, aggro: 70,
    tell: 'glass-small tail flicker', drops: { prawn: 1 }, color: '#dc9274', size: 10,
  },
  mudskipper: {
    id: 'mudskipper', name: 'Ikan Gelodok', english: 'mudskipper', temperament: 'skittish', habitat: 'shore', hp: 9, damage: 0, speed: 66, aggro: 76,
    tell: 'skips twice over wet mud', drops: { rawFish: 1 }, color: '#6e9da1', size: 13,
  },
  egret: {
    id: 'egret', name: 'Kuntul Karang', english: 'reef egret', temperament: 'skittish', habitat: 'shore', hp: 12, damage: 0, speed: 82, aggro: 96,
    tell: 'white wings open before it leaves', drops: { feather: 1 }, color: '#ece7d6', size: 18,
  },
  hornet: {
    id: 'hornet', name: 'Tawon Rawa', english: 'marsh hornet', temperament: 'swarm', habitat: 'land', hp: 18, damage: 6, speed: 105, aggro: 132,
    tell: 'a tightening amber spiral, then needles', drops: { resin: 1 }, color: '#d8a33c', size: 16,
  },
  snake: {
    id: 'snake', name: 'Ular Bakau', english: 'mangrove snake', temperament: 'ambush', habitat: 'land', hp: 26, damage: 15, speed: 78, aggro: 88,
    tell: 'the leaf-shadow draws into an S', drops: { resin: 1 }, color: '#4f6d31', size: 21,
  },
  hermit: {
    id: 'hermit', name: 'Kelomang Batu', english: 'stone hermit', temperament: 'passive', habitat: 'shore', hp: 10, damage: 0, speed: 30, aggro: 34,
    tell: 'shell clicks against shell', drops: { shellShard: 1 }, color: '#ba9361', size: 12,
  },
  stingray: {
    id: 'stingray', name: 'Pari Pasir', english: 'sand stingray', temperament: 'defensive', habitat: 'shallow', hp: 30, damage: 10, speed: 62, aggro: 72,
    tell: 'sand lifts in a diamond before the tail', drops: { rawFish: 1 }, color: '#687d78', size: 27,
  },
  owl: {
    id: 'owl', name: 'Celepuk Malam', english: 'night scops owl', temperament: 'passive', habitat: 'land', hp: 15, damage: 0, speed: 74, aggro: 70,
    tell: 'two amber eyes blink after sunset', drops: { feather: 1 }, color: '#8c7452', size: 17,
  },
};

export const CREATURE_IDS_12 = Object.keys(CREATURES);
