export const RECIPES = [
  { id: 'stoneKnife', no: 1, name: 'Pisau Batu', kind: 'tool', verb: 'CRAFT', ingredients: { stone: 2, reedFiber: 1 }, summary: 'a stone edge for roots, reeds and shellfish', unlock: 'opens careful harvesting' },
  { id: 'stoneAxe', no: 2, name: 'Kapak Batu', kind: 'tool', verb: 'CRAFT', ingredients: { stone: 2, driftwood: 2, rattan: 2 }, summary: 'opens palms, bamboo and wreck planks', unlock: 'heavy woodwork' },
  { id: 'bambooSpear', no: 3, name: 'Tombak Bambu', kind: 'tool', verb: 'CRAFT', ingredients: { bamboo: 2, rattan: 2, stone: 1 }, summary: 'a long answer to tusks and crocodile eyes', unlock: 'safer melee' },
  { id: 'rattanRod', no: 4, name: 'Joran Rotan', kind: 'tool', verb: 'CRAFT', ingredients: { rattan: 3, bamboo: 2, shellShard: 1 }, summary: 'fish the bright edge of falling tide', unlock: 'fishing nodes' },
  { id: 'wreckMachete', no: 5, name: 'Parang Bangkai', kind: 'tool', verb: 'CRAFT', ingredients: { scrap: 3, driftwood: 2, rattan: 2 }, summary: 'wreck steel honed into one bright edge', unlock: 'best blade' },
  { id: 'mangroveTrap', no: 6, name: 'Perangkap Bakau', kind: 'tool', verb: 'CRAFT', ingredients: { reedFiber: 4, bamboo: 2, rattan: 2 }, summary: 'a woven patience for crabs and prawns', unlock: 'trap nodes' },
  { id: 'signalMirror', no: 7, name: 'Cermin Suar', kind: 'tool', verb: 'CRAFT', ingredients: { scrap: 2, shellShard: 1, resin: 1 }, summary: 'a palm-sized sun for the rescue horizon', unlock: 'signal pyre' },

  { id: 'campfire', no: 8, name: 'Api Unggun', kind: 'camp', verb: 'BUILD', ingredients: { driftwood: 3, stone: 2, reedFiber: 1 }, summary: 'warmth, cooking and a small circle of courage', unlock: 'cook meals' },
  { id: 'leafShelter', no: 9, name: 'Pondok Daun', kind: 'camp', verb: 'BUILD', ingredients: { palmFrond: 5, bamboo: 3, rattan: 3 }, summary: 'a low leaf roof that keeps warmth through rain', unlock: 'dry sleep' },
  { id: 'rainCatcher', no: 10, name: 'Tadah Hujan', kind: 'camp', verb: 'BUILD', ingredients: { palmFrond: 3, scrap: 2, shellShard: 1 }, summary: 'turns monsoon noise into clean drinking water', unlock: 'rainwater' },
  { id: 'dryingRack', no: 11, name: 'Para-para', kind: 'camp', verb: 'BUILD', ingredients: { bamboo: 3, reedFiber: 3, rattan: 2 }, summary: 'keeps fish and meat from spoiling in the wet', unlock: 'food stores' },
  { id: 'rescueRaft', no: 12, name: 'Sampan Rakit', kind: 'camp', verb: 'BUILD', ingredients: { driftwood: 8, bamboo: 5, rattan: 5, scrap: 3 }, summary: 'a lashed escape hull for the ninth-day sea lane', unlock: 'escape body' },
  { id: 'signalPyre', no: 13, name: 'Tugu Suar', kind: 'camp', verb: 'BUILD', ingredients: { stone: 5, resin: 4, driftwood: 3, signalMirror: 1 }, summary: 'resin smoke and mirror-flash calling the perahu home', unlock: 'rescue signal' },

  { id: 'pepesFish', no: 14, name: 'Pepes Ikan', kind: 'meal', verb: 'COOK', ingredients: { rawFish: 1, palmFrond: 1, resin: 1 }, summary: 'fish steamed in nipah leaf over damar smoke', unlock: '+ hunger, warmth' },
  { id: 'grilledPrawn', no: 15, name: 'Udang Bakar', kind: 'meal', verb: 'COOK', ingredients: { prawn: 2, driftwood: 1 }, summary: 'sweet prawns blistered over embers', unlock: '+ stamina' },
  { id: 'coconutSoup', no: 16, name: 'Sup Kelapa', kind: 'meal', verb: 'COOK', ingredients: { coconut: 1, shellfish: 1, cleanWater: 1 }, summary: 'a hot coconut broth against the wet night', unlock: '+ hydration' },
  { id: 'roastTaro', no: 17, name: 'Ubi Panggang', kind: 'meal', verb: 'COOK', ingredients: { taro: 2, palmFrond: 1 }, summary: 'marsh taro roasted black at the skin', unlock: '+ hunger' },
  { id: 'crabSatay', no: 18, name: 'Sate Kepiting', kind: 'meal', verb: 'COOK', ingredients: { crabMeat: 2, bamboo: 1, resin: 1 }, summary: 'mangrove crab skewered on green bamboo', unlock: '+ health' },
];

export const TOOL_IDS = RECIPES.filter((recipe) => recipe.kind === 'tool').map((recipe) => recipe.id);
export const CAMP_IDS = RECIPES.filter((recipe) => recipe.kind === 'camp').map((recipe) => recipe.id);
export const MEAL_IDS = RECIPES.filter((recipe) => recipe.kind === 'meal').map((recipe) => recipe.id);

export function recipeById(id) {
  return RECIPES.find((recipe) => recipe.id === id);
}
