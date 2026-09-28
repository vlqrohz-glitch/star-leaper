/**
 * Level 6 Layout & World Data - Dust Devil Canyon
 * Theme: Wild West Desert Biome featuring Sandstone Mesas, Cacti, Pistol Gunslingers & Dynamite Bandits
 */
export const LEVEL_6_DATA = {
  id: 'level_6',
  name: 'Dust Devil Canyon - Sector West',
  theme: {
    key: 'desert',
    name: 'Desert Canyon',
    skyColor: 0x3d1a0d
  },
  width: 2600,
  height: 450,
  deathZoneY: 480,

  spawn: {
    x: 80,
    y: 360
  },

  goal: {
    x: 2480,
    y: 280,
    type: 'saloon_gateway'
  },

  platforms: [
    // Section 1: Canyon Basin Entrance
    { x: 220, y: 434, width: 440, height: 32, type: 'ground_desert' },

    // Section 2: Sandstone Butte Ascents
    { x: 540, y: 360, width: 130, height: 22, type: 'platform_desert' },
    { x: 760, y: 300, width: 130, height: 22, type: 'platform_desert' },

    // Section 3: Old Mining Wooden Trestle & Saloon Scaffolds
    { x: 990, y: 240, width: 150, height: 20, type: 'platform_wood' },
    { x: 1250, y: 220, width: 160, height: 20, type: 'platform_wood' },

    // Section 4: High Mesa Terraces
    { x: 1540, y: 280, width: 130, height: 22, type: 'platform_desert' },
    { x: 1810, y: 230, width: 150, height: 22, type: 'platform_desert' },

    // Section 5: Outlaw Gulch & Grand Canyon Gateway
    { x: 2110, y: 320, width: 140, height: 22, type: 'platform_desert' },
    { x: 2360, y: 300, width: 160, height: 22, type: 'platform_desert' },
    { x: 2500, y: 300, width: 130, height: 22, type: 'platform_wood' }
  ],

  // Checkpoints: Mid-canyon waystation
  checkpoints: [
    { x: 1250, y: 190 }
  ],

  // Secret Areas: High cliff outlaw cache
  secrets: [
    { x: 1250, y: 90, width: 70, height: 60, bonusScore: 500, bonusText: 'OUTLAW HIDEOUT DISCOVERED!' }
  ],

  // Cacti spikes & Desert hazard zones
  hazardZones: [
    { x: 670, y: 430, width: 36, height: 24, type: 'cactus' },
    { x: 1420, y: 430, width: 40, height: 24, type: 'cactus' },
    { x: 1980, y: 430, width: 36, height: 24, type: 'cactus' }
  ],

  // Collectibles: 22 Crystals + Gold Nuggets (+250)
  collectibles: [
    { x: 180, y: 390 },
    { x: 280, y: 390 },
    { x: 380, y: 390 },
    { x: 540, y: 310 },
    { x: 650, y: 260, type: 'crystal_ancient', value: 250 },
    { x: 760, y: 250 },
    { x: 880, y: 200 },
    { x: 990, y: 190 },
    { x: 1120, y: 170 },
    { x: 1250, y: 160, type: 'crystal_ancient', value: 250 },
    { x: 1400, y: 230 },
    { x: 1540, y: 230 },
    { x: 1680, y: 190 },
    { x: 1810, y: 180, type: 'crystal_ancient', value: 250 },
    { x: 1950, y: 240 },
    { x: 2040, y: 260 },
    { x: 2110, y: 270 },
    { x: 2230, y: 250 },
    { x: 2360, y: 240, type: 'crystal_ancient', value: 250 },
    { x: 2420, y: 230 },
    { x: 2480, y: 220 },
    { x: 2540, y: 220, type: 'crystal_ancient', value: 250 }
  ],

  // Power-Ups
  powerUps: [
    { x: 880, y: 170, type: 'AEGIS_CORE' },
    { x: 1680, y: 160, type: 'NOVA_BURST' }
  ],

  // Enemies: Pistol Gunslingers & Dynamite Bandits
  enemies: [
    { type: 'VOID_CRAWLER', x: 320, y: 410 },
    { type: 'GUNSLINGER', x: 560, y: 340 },
    { type: 'DYNAMITE_BANDIT', x: 780, y: 280 },
    { type: 'GUNSLINGER', x: 1260, y: 200 },
    { type: 'DYNAMITE_BANDIT', x: 1550, y: 260 },
    { type: 'GUNSLINGER', x: 1820, y: 210 },
    { type: 'DYNAMITE_BANDIT', x: 2120, y: 300 },
    { type: 'GUNSLINGER', x: 2370, y: 280 }
  ],

  // Authentic Wild West Cowboy Country Environmental Scenery & Character POIs
  decorations: [
    // Sheriff Wyatt's Office & Jailhouse
    { x: 360, y: 418, texture: 'poi_sheriff_office', label: '[POI] SHERIFF WYATT • JAILHOUSE', labelColor: '#facc15', depth: 8 },
    // Saguaro Cacti along Canyon floor
    { x: 140, y: 418, texture: 'scenery_cactus_tall', depth: 7 },
    { x: 450, y: 418, texture: 'scenery_cactus_tall', depth: 7 },
    { x: 490, y: 418, texture: 'scenery_cactus_small', depth: 7 },
    { x: 260, y: 418, texture: 'scenery_wagon_wheel', depth: 9 },
    { x: 510, y: 418, texture: 'scenery_skull', depth: 9 },
    // Rolling Desert Tumbleweed
    { x: 620, y: 412, texture: 'scenery_tumbleweed', drift: 90, depth: 9 },

    // Billy the Kid's 2-Story Outlaw Saloon
    { x: 1130, y: 418, texture: 'poi_saloon', label: '[POI] BILLY THE KID • OUTLAW SALOON', labelColor: '#fb923c', depth: 8 },
    { x: 1040, y: 418, texture: 'scenery_wagon_wheel', depth: 9 },
    { x: 1220, y: 418, texture: 'scenery_cactus_tall', depth: 7 },
    { x: 1350, y: 418, texture: 'scenery_skull', depth: 9 },
    { x: 1460, y: 418, texture: 'scenery_cactus_small', depth: 7 },

    // Prospector Pete's Gold Assay & Bank
    { x: 1960, y: 418, texture: 'poi_frontier_bank', label: '[POI] PROSPECTOR PETE • GOLD ASSAY', labelColor: '#fde047', depth: 8 },
    { x: 1870, y: 418, texture: 'scenery_cactus_tall', depth: 7 },
    { x: 2040, y: 418, texture: 'scenery_wagon_wheel', depth: 9 },
    { x: 2150, y: 418, texture: 'scenery_tumbleweed', drift: 110, depth: 9 },
    { x: 2280, y: 418, texture: 'scenery_cactus_tall', depth: 7 },
    { x: 2320, y: 418, texture: 'scenery_cactus_small', depth: 7 }
  ]
};
