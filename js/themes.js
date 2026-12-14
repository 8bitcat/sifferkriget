// SIFFERKRIGET — platserna. Bana 1 i staden, bana 2 i öknen … och sedan runt igen.
//   high = vägen går på pelare högt upp (annars på marken), props = saker vid sidan av vägen:
//   m = modeller att välja bland, step = meter mellan varje på varje sida, x = avstånd från vägens mitt, y = höjd, s = storlek
export const THEMES = [
  { id: 'stad', name: 'Staden', sky: '#a8bdd6', fog: ['#b3c4da', 55, 190], hemi: ['#eaf2ff', '#59657a', 1.25], sun: ['#fff4e0', 2.3],
    road: '#55585e', edge: '#e8b21c', dash: '#c9ccd2', rail: 'railing', high: { pillar: '#6c7686', mist: '#dfe7f1' },
    props: [{ m: ['tower_a', 'tower_b', 'tower_c'], step: 9, x: [16, 86], y: [-95, -65], s: [0.8, 1.4] }] },
  { id: 'oken', name: 'Öknen', sky: '#f2d6a2', fog: ['#efd3a0', 45, 200], hemi: ['#fff1d6', '#9a7a50', 1.35], sun: ['#fff0d0', 2.7],
    road: '#6f655b', edge: '#f4f1ea', dash: '#e9e2d2', rail: 'rail_stone', ground: '#e2c48b',
    props: [{ m: ['cactus_a', 'cactus_b'], step: 5, x: [7.5, 34], s: [0.8, 1.4] }, { m: ['rock_desert'], step: 7, x: [7, 40], s: [0.5, 1.6] },
      { m: ['dune'], step: 14, x: [18, 70], y: [-1.2, -0.4], s: [1, 2.2] }, { m: ['mesa'], step: 38, x: [70, 150], s: [1, 1.9] }] },
  { id: 'djungel', name: 'Djungeln', sky: '#b4dcc0', fog: ['#a2d0ae', 35, 150], hemi: ['#f0fff0', '#3f5a33', 1.2], sun: ['#fff8e0', 2.2],
    road: '#6e5640', edge: '#d9c9a0', dash: '#b8a27e', rail: 'rail_wood', ground: '#4c8236',
    props: [{ m: ['jtree_a', 'jtree_b'], step: 6, x: [9, 30], s: [0.9, 1.4] }, { m: ['palm'], step: 7, x: [7.5, 26], s: [0.9, 1.3] },
      { m: ['bush'], step: 3.5, x: [6.5, 22], s: [0.7, 1.5] }, { m: ['rock_moss'], step: 11, x: [7, 30], s: [0.6, 1.5] }] },
  { id: 'vinter', name: 'Snöfjället', sky: '#cfe0f0', fog: ['#dde8f2', 40, 180], hemi: ['#ffffff', '#7d8ea3', 1.4], sun: ['#ffffff', 2.2],
    road: '#5c636d', edge: '#ffffff', dash: '#dfe6ee', rail: 'rail_snow', ground: '#f2f6fa', fx: 'snow',
    props: [{ m: ['pine_a', 'pine_b'], step: 4, x: [7.5, 36], s: [0.8, 1.5] }, { m: ['rock_snow'], step: 9, x: [7, 34], s: [0.6, 1.6] },
      { m: ['mountain'], step: 30, x: [80, 160], y: [-4, 0], s: [1, 2.2] }] },
  { id: 'hav', name: 'Havsbron', sky: '#9fd3ef', fog: ['#b5e0f2', 60, 220], hemi: ['#f4fbff', '#3f7fa8', 1.3], sun: ['#fff6e2', 2.5],
    road: '#5a5e66', edge: '#ffffff', dash: '#d8dde4', rail: 'rail_bridge', high: { pillar: '#d6dbe2', water: '#2f8fc4', waterY: -12 },
    props: [{ m: ['island'], step: 22, x: [22, 90], y: [-12.6, -12.2], s: [1, 2.2] }, { m: ['boat'], step: 26, x: [14, 70], y: [-12.1, -12.1], s: [1, 1.4] },
      { m: ['lighthouse'], step: 90, x: [30, 60], y: [-12.4, -12.4], s: [1.2, 1.5] }] },
  { id: 'vulkan', name: 'Vulkanen', sky: '#4a2c28', fog: ['#5a3029', 35, 170], hemi: ['#ffd2b0', '#2a1a18', 0.95], sun: ['#ffb070', 2.4],
    road: '#38373c', edge: '#ff8a24', dash: '#7d6f6a', rail: 'rail_basalt', ground: '#2c2523', fx: 'embers', lava: '#ff6a14',
    props: [{ m: ['lava_rock'], step: 5, x: [7, 36], s: [0.6, 1.7] }, { m: ['volcano'], step: 70, x: [90, 160], s: [1, 1.6] }] },
];
// 1.2 värld 2, «Titanens rike» (bana 101–): Kristallgrottan och Molnriket turas om
export const THEMES2 = [
  { id: 'kristall', name: 'Kristallgrottan', sky: '#2a2240', fog: ['#3a2f58', 30, 160], hemi: ['#d8c8ff', '#2a2238', 1.1], sun: ['#e6d8ff', 2.1],
    road: '#3d3a48', edge: '#b07cff', dash: '#7d72a0', rail: 'rail_crystal', ground: '#2e2740', fx: 'sparkle',
    props: [{ m: ['crystal_a', 'crystal_b'], step: 5, x: [7.5, 34], s: [0.8, 1.6] }, { m: ['stalagmite'], step: 8, x: [9, 40], s: [0.8, 1.8] },
      { m: ['crystal_b'], step: 30, x: [40, 90], s: [3, 5] }] },
  { id: 'moln', name: 'Molnriket', sky: '#8fc8ff', fog: ['#cfe6ff', 60, 230], hemi: ['#ffffff', '#7aa0c8', 1.35], sun: ['#fff4d8', 2.6],
    road: '#5c606a', edge: '#e8b31f', dash: '#e9e2d2', rail: 'rail_gold', high: { pillar: '#e9e4d6', mist: '#ffffff' },
    props: [{ m: ['cloud'], step: 16, x: [16, 90], y: [-24, -10], s: [1, 2.4] }, { m: ['sky_island'], step: 34, x: [24, 80], y: [-8, 6], s: [0.8, 1.5] },
      { m: ['airship'], step: 70, x: [30, 70], y: [8, 16], s: [1.2, 1.8] }] },
];
export const themeFor = level => level >= 101 ? THEMES2[(level - 101) % THEMES2.length] : THEMES[(level - 1) % THEMES.length];
