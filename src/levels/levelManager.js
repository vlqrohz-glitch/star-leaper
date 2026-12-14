import { LEVEL_1_DATA } from './level1.js';
import { LEVEL_2_DATA } from './level2.js';
import { LEVEL_3_DATA } from './level3.js';
import { LEVEL_4_DATA } from './level4.js';
import { LEVEL_5_DATA } from './level5.js';
import { LEVEL_6_DATA } from './level6.js';
import { BOSS_CONFIGS } from '../entities/Boss.js';

export const ZENITH_EPOCHS = Object.freeze({
  1: {
    epochId: 'greek',
    name: 'Ancient Greece',
    title: 'ZENITH RUINS • ANCIENT GREECE (PARTHENON)',
    groundType: 'ground_ruins_greek',
    platformType: 'platform_ruins_greek',
    poiTexture: 'poi_greek_parthenon',
    poiLabel: '[POI] ARCHON LEONIDAS • PARTHENON CITADEL',
    poiColor: '#facc15',
    scenery: [
      { texture: 'scenery_greek_column', offsetX: 0.15, y: 418, depth: 7 },
      { texture: 'scenery_spartan_shield', offsetX: 0.38, y: 418, depth: 9 },
      { texture: 'scenery_greek_column', offsetX: 0.65, y: 220, depth: 7 }
    ]
  },
  2: {
    epochId: 'caveman',
    name: 'Prehistoric Cavemen',
    title: 'ZENITH RUINS • PREHISTORIC STONE AGE (CAVEMEN)',
    groundType: 'ground_ruins_caveman',
    platformType: 'platform_ruins_caveman',
    poiTexture: 'poi_cave_den',
    poiLabel: '[POI] CHIEF OGG • SABERTOOTH MEGALITH',
    poiColor: '#fb923c',
    scenery: [
      { texture: 'scenery_cave_fire', offsetX: 0.18, y: 418, depth: 9 },
      { texture: 'scenery_cave_fire', offsetX: 0.68, y: 250, depth: 9 }
    ]
  },
  3: {
    epochId: 'viking',
    name: 'Norse Vikings',
    title: 'ZENITH RUINS • NORSE VIKINGS (VALHALLA FJORD)',
    groundType: 'ground_ruins_viking',
    platformType: 'platform_ruins_viking',
    poiTexture: 'poi_viking_longboat',
    poiLabel: '[POI] JARL RAGNAR • VALHALLA FJORD',
    poiColor: '#60a5fa',
    scenery: [
      { texture: 'scenery_viking_shield', offsetX: 0.16, y: 418, depth: 8 },
      { texture: 'scenery_viking_shield', offsetX: 0.72, y: 240, depth: 8 }
    ]
  },
  4: {
    epochId: 'aztec',
    name: 'Aztec Empire',
    title: 'ZENITH RUINS • AZTEC EMPIRE (SUN PYRAMID)',
    groundType: 'ground_ruins_aztec',
    platformType: 'platform_ruins_aztec',
    poiTexture: 'poi_aztec_pyramid',
    poiLabel: '[POI] EMPEROR MONTEZUMA • SUN PYRAMID',
    poiColor: '#06b6d4',
    scenery: [
      { texture: 'scenery_aztec_sundisk', offsetX: 0.20, y: 418, depth: 9 },
      { texture: 'scenery_aztec_sundisk', offsetX: 0.62, y: 230, depth: 9 }
    ]
  },
  5: {
    epochId: 'victorian',
    name: 'Victorian Era',
    title: 'ZENITH RUINS • VICTORIAN ERA (STEAMPUNK LONDON)',
    groundType: 'ground_ruins_victorian',
    platformType: 'platform_ruins_victorian',
    poiTexture: 'poi_victorian_clocktower',
    poiLabel: '[POI] INVENTOR BABBAGE • STEAM FOUNDRY',
    poiColor: '#d97706',
    scenery: [
      { texture: 'scenery_gas_lamp', offsetX: 0.15, y: 418, depth: 8 },
      { texture: 'scenery_gas_lamp', offsetX: 0.48, y: 320, depth: 8 },
      { texture: 'scenery_gas_lamp', offsetX: 0.78, y: 260, depth: 8 }
    ]
  },
  6: {
    epochId: 'ottoman',
    name: 'Ottoman Empire',
    title: 'ZENITH RUINS • OTTOMAN EMPIRE (TOPKAPI CITADEL)',
    groundType: 'ground_ruins_ottoman',
    platformType: 'platform_ruins_ottoman',
    poiTexture: 'poi_ottoman_bazaar',
    poiLabel: '[POI] SULTAN SULEIMAN • TOPKAPI CITADEL',
    poiColor: '#0284c7',
    scenery: [
      { texture: 'scenery_ottoman_minaret', offsetX: 0.18, y: 418, depth: 7 },
      { texture: 'scenery_ottoman_minaret', offsetX: 0.75, y: 240, depth: 7 }
    ]
  },
  7: {
    epochId: 'nomad',
    name: 'Silk Road Nomads',
    title: 'ZENITH RUINS • SILK ROAD NOMADS (STEPPE OASIS)',
    groundType: 'ground_ruins_nomad',
    platformType: 'platform_ruins_nomad',
    poiTexture: 'poi_nomad_caravan',
    poiLabel: '[POI] KHAN TEMÜJIN • STEPPE CARAVAN',
    poiColor: '#f59e0b',
    scenery: [
      { texture: 'scenery_nomad_yurt', offsetX: 0.22, y: 418, depth: 8 },
      { texture: 'scenery_nomad_yurt', offsetX: 0.70, y: 250, depth: 8 }
    ]
  },
  8: {
    epochId: 'egypt',
    name: 'Ancient Egypt',
    title: 'ZENITH RUINS • ANCIENT EGYPT (VALLEY OF PHARAOHS)',
    groundType: 'ground_ruins_egypt',
    platformType: 'platform_ruins_egypt',
    poiTexture: 'poi_egypt_sphinx',
    poiLabel: '[POI] PHARAOH RAMSES • VALLEY OF KINGS',
    poiColor: '#facc15',
    scenery: [
      { texture: 'scenery_egypt_obelisk', offsetX: 0.18, y: 418, depth: 7 },
      { texture: 'scenery_egypt_obelisk', offsetX: 0.74, y: 230, depth: 7 }
    ]
  },
  9: {
    epochId: 'roman',
    name: 'Ancient Rome',
    title: 'ZENITH RUINS • ANCIENT ROME (COLOSSEUM FORUM)',
    groundType: 'ground_ruins_roman',
    platformType: 'platform_ruins_roman',
    poiTexture: 'poi_roman_colosseum',
    poiLabel: '[POI] IMPERATOR CAESAR • FORUM AUGUSTUM',
    poiColor: '#ef4444',
    scenery: [
      { texture: 'scenery_roman_aqueduct', offsetX: 0.18, y: 418, depth: 7 },
      { texture: 'scenery_roman_aqueduct', offsetX: 0.70, y: 240, depth: 7 }
    ]
  },
  10: {
    epochId: 'chrono',
    name: 'The Chrono Nexus',
    title: 'ZENITH RUINS • THE CHRONO NEXUS (CONVERGENCE OF AGES)',
    groundType: 'ground_ruins_chrono',
    platformType: 'platform_ruins_chrono',
    poiTexture: 'poi_chrono_nexus',
    poiLabel: '[POI] CHRONO TITAN • CONVERGENCE OF AGES',
    poiColor: '#c084fc',
    scenery: [
      { texture: 'scenery_temporal_portal', offsetX: 0.20, y: 418, depth: 8 },
      { texture: 'scenery_temporal_portal', offsetX: 0.75, y: 230, depth: 8 }
    ]
  }
});

export const SECTOR_THEMES = Object.freeze({
  1: {
    key: 'frontier',
    name: 'Celestial Frontier',
    sectorName: 'SECTOR ALPHA - ORION OUTPOST',
    groundType: 'ground',
    platformType: 'platform',
    primaryEnemy: 'DRIFTER_DRONE',
    secondaryEnemy: 'DRIFTER_DRONE',
    powerUp: 'AEGIS_CORE'
  },
  2: {
    key: 'station',
    name: 'Orbital Station',
    sectorName: 'SECTOR BETA - MOONFALL STATION',
    groundType: 'ground_station',
    platformType: 'platform_station',
    primaryEnemy: 'VOID_CRAWLER',
    secondaryEnemy: 'DRIFTER_DRONE',
    powerUp: 'CHRONO_CORE'
  },
  3: {
    key: 'nebula',
    name: 'Cosmic Nebula',
    sectorName: 'SECTOR GAMMA - NEBULA RIFT',
    groundType: 'ground_nebula',
    platformType: 'platform_nebula',
    primaryEnemy: 'ORBITAL_SENTINEL',
    secondaryEnemy: 'VOID_CRAWLER',
    powerUp: 'WARP_CORE'
  },
  4: {
    key: 'volcano',
    name: 'Volcanic Caldera',
    sectorName: 'SECTOR DELTA - EMBER CRATER',
    groundType: 'ground_volcanic',
    platformType: 'platform_volcanic',
    primaryEnemy: 'RIFT_HOPPER',
    secondaryEnemy: 'ORBITAL_SENTINEL',
    powerUp: 'AEGIS_CORE'
  },
  5: {
    key: 'ruins',
    name: 'Ancient Zenith Ruins',
    sectorName: 'SECTOR OMEGA - ZENITH RUINS',
    groundType: 'ground_ruins_greek',
    platformType: 'platform_ruins_greek',
    primaryEnemy: 'NEBULA_WISP',
    secondaryEnemy: 'RIFT_HOPPER',
    powerUp: 'HYPER_CORE'
  },
  6: {
    key: 'desert',
    name: 'Desert Canyon',
    sectorName: 'SECTOR WEST - DUST DEVIL CANYON',
    groundType: 'ground_desert',
    platformType: 'platform_desert',
    primaryEnemy: 'GUNSLINGER',
    secondaryEnemy: 'DYNAMITE_BANDIT',
    powerUp: 'AEGIS_CORE'
  }
});

/**
 * Generates rich, sector-thematic environmental decorations, character POIs, and scenery
 * @param {number} sector 1 to 6
 * @param {number} worldWidth World length in pixels
 * @param {number} subLevel Sublevel number 1-10
 * @param {boolean} isBoss Whether this is the final boss arena
 * @returns {Array<object>} Array of decoration objects
 */
export function createSectorDecorations(sector = 1, worldWidth = 2400, subLevel = 1, isBoss = false) {
  if (isBoss) {
    if (sector === 6) {
      return [
        { x: 160, y: 418, texture: 'poi_sheriff_office', label: '[POI] SHERIFF WYATT • LAST STAND', labelColor: '#facc15', depth: 8 },
        { x: 80, y: 418, texture: 'scenery_cactus_tall', depth: 7 },
        { x: 260, y: 418, texture: 'scenery_wagon_wheel', depth: 9 },
        { x: 1160, y: 418, texture: 'poi_saloon', label: '[POI] EL DIABLO • OUTLAW LAIR', labelColor: '#ef4444', depth: 8 },
        { x: 1250, y: 418, texture: 'scenery_skull', depth: 9 },
        { x: 1300, y: 418, texture: 'scenery_cactus_tall', depth: 7 },
        { x: 120, y: 402, texture: 'holo_sign' }
      ];
    }
    if (sector === 4) {
      return [
        { x: 160, y: 418, texture: 'poi_volcanic_foundry', label: '[POI] FORGE-MASTER VULCAN • MAGMA FORGE', labelColor: '#f97316', depth: 8 },
        { x: 1240, y: 418, texture: 'poi_volcanic_extractor', label: '[POI] PYRA • CORE REACTOR', labelColor: '#ef4444', depth: 8 },
        { x: 120, y: 402, texture: 'holo_sign' },
        { x: 1280, y: 402, texture: 'pipe_station' }
      ];
    }
    if (sector === 2) {
      return [
        { x: 160, y: 418, texture: 'poi_station_hangar', label: '[POI] CHIEF JAX • BATTLE DOCK', labelColor: '#facc15', depth: 8 },
        { x: 1240, y: 418, texture: 'poi_station_cryolab', label: '[POI] DR. ARIS • CRYO-CHAMBER', labelColor: '#38bdf8', depth: 8 },
        { x: 120, y: 402, texture: 'holo_sign' },
        { x: 1280, y: 402, texture: 'pipe_station' }
      ];
    }
    if (sector === 3) {
      return [
        { x: 160, y: 418, texture: 'poi_nebula_sanctuary', label: '[POI] ASTRAL SEER LUMEN • STAR CRADLE', labelColor: '#c084fc', depth: 8 },
        { x: 1240, y: 418, texture: 'poi_nebula_siphon', label: '[POI] ZEPHYR • COSMIC SINK', labelColor: '#06b6d4', depth: 8 },
        { x: 120, y: 402, texture: 'holo_sign' }
      ];
    }
    if (sector === 5) {
      return [
        { x: 160, y: 418, texture: 'poi_ruins_vault', label: '[POI] ARCH-ARCHIVIST SOLON • OMEGA VAULT', labelColor: '#fde047', depth: 8 },
        { x: 1240, y: 418, texture: 'poi_ruins_shrine', label: '[POI] AETHELGARD • TITAN SANCTUARY', labelColor: '#38bdf8', depth: 8 },
        { x: 120, y: 402, texture: 'holo_sign' }
      ];
    }
    return [
      { x: 160, y: 418, texture: 'poi_frontier_uplink', label: '[POI] COMMANDER ORION • SECTOR DEFENSE', labelColor: '#38bdf8', depth: 8 },
      { x: 1240, y: 418, texture: 'poi_frontier_nav', label: '[POI] NOVA • WARP NEXUS', labelColor: '#00f0ff', depth: 8 },
      { x: 120, y: 402, texture: 'holo_sign' },
      { x: 1280, y: 402, texture: 'pipe_station' }
    ];
  }

  // Sublevels 2 through 9
  if (sector === 6) {
    return [
      { x: 260, y: 418, texture: 'poi_sheriff_office', label: '[POI] SHERIFF WYATT • JAILHOUSE', labelColor: '#facc15', depth: 8 },
      { x: 140, y: 418, texture: 'scenery_cactus_tall', depth: 7 },
      { x: 380, y: 418, texture: 'scenery_cactus_small', depth: 7 },
      { x: 420, y: 418, texture: 'scenery_wagon_wheel', depth: 9 },
      { x: 460, y: 418, texture: 'scenery_skull', depth: 9 },
      { x: Math.round(worldWidth * 0.45), y: 418, texture: 'poi_saloon', label: '[POI] BILLY THE KID • OUTLAW SALOON', labelColor: '#fb923c', depth: 8 },
      { x: Math.round(worldWidth * 0.45) + 90, y: 418, texture: 'scenery_cactus_tall', depth: 7 },
      { x: Math.round(worldWidth * 0.45) + 120, y: 418, texture: 'scenery_wagon_wheel', depth: 9 },
      { x: Math.round(worldWidth * 0.72), y: 418, texture: 'poi_frontier_bank', label: '[POI] PROSPECTOR PETE • GOLD ASSAY', labelColor: '#fde047', depth: 8 },
      { x: Math.round(worldWidth * 0.72) + 80, y: 418, texture: 'scenery_tumbleweed', drift: 90, depth: 9 },
      { x: worldWidth - 220, y: 418, texture: 'scenery_cactus_tall', depth: 7 },
      { x: 120, y: 402, texture: 'holo_sign' }
    ];
  }

  if (sector === 4) {
    return [
      { x: 300, y: 418, texture: 'poi_volcanic_foundry', label: '[POI] FORGE-MASTER VULCAN • OBSIDIAN SMELTER', labelColor: '#f97316', depth: 8 },
      { x: Math.round(worldWidth * 0.58), y: 270, texture: 'poi_volcanic_extractor', label: '[POI] PYRA • THERMAL EXTRACTOR', labelColor: '#ef4444', depth: 8 },
      { x: 120, y: 402, texture: 'holo_sign' }
    ];
  }

  if (sector === 2) {
    return [
      { x: 300, y: 418, texture: 'poi_station_hangar', label: '[POI] CHIEF JAX • TITAN MECHA BAY', labelColor: '#facc15', depth: 8 },
      { x: Math.round(worldWidth * 0.62), y: 260, texture: 'poi_station_cryolab', label: '[POI] DR. ARIS • CYBER CRYO-LAB', labelColor: '#38bdf8', depth: 8 },
      { x: 120, y: 402, texture: 'holo_sign' }
    ];
  }

  if (sector === 3) {
    return [
      { x: 280, y: 418, texture: 'poi_nebula_sanctuary', label: '[POI] ASTRAL SEER LUMEN • VOID SANCTUARY', labelColor: '#c084fc', depth: 8 },
      { x: Math.round(worldWidth * 0.6), y: 300, texture: 'poi_nebula_siphon', label: '[POI] ZEPHYR • RIFT SIPHON', labelColor: '#06b6d4', depth: 8 },
      { x: 120, y: 402, texture: 'holo_sign' }
    ];
  }

  if (sector === 5) {
    const epoch = ZENITH_EPOCHS[subLevel] || ZENITH_EPOCHS[1];
    const decors = [
      { x: 300, y: 418, texture: epoch.poiTexture, label: epoch.poiLabel, labelColor: epoch.poiColor, depth: 8 }
    ];
    if (epoch.scenery) {
      epoch.scenery.forEach(sc => {
        decors.push({
          x: Math.round(worldWidth * sc.offsetX),
          y: sc.y,
          texture: sc.texture,
          depth: sc.depth || 7
        });
      });
    }
    return decors;
  }

  return [
    { x: 280, y: 418, texture: 'poi_frontier_uplink', label: '[POI] COMMANDER ORION • GATEWAY UPLINK', labelColor: '#38bdf8', depth: 8 },
    { x: Math.round(worldWidth * 0.55), y: 250, texture: 'poi_frontier_nav', label: '[POI] NOVA • ASTRAL BEACON', labelColor: '#00f0ff', depth: 8 },
    { x: 120, y: 402, texture: 'holo_sign' }
  ];
}

/**
 * Generates Sublevel 10: The Dedicated Final Boss Arena for a sector
 * @param {number} sector 1 to 6
 * @returns {object} Boss level definition
 */
export function createBossArenaData(sector = 1) {
  const theme = SECTOR_THEMES[sector] || SECTOR_THEMES[1];
  const bossMeta = BOSS_CONFIGS[sector] || BOSS_CONFIGS[1];

  let groundType = theme.groundType;
  let platformType = theme.platformType;
  let arenaName = `${theme.sectorName} • [FINAL BOSS: ${bossMeta.name}]`;

  if (sector === 5) {
    const epoch = ZENITH_EPOCHS[10];
    groundType = epoch.groundType;
    platformType = epoch.platformType;
    arenaName = epoch.title;
  }

  return {
    id: `level_${sector}_10`,
    sectorIndex: sector,
    subLevel: 10,
    isBossLevel: true,
    name: arenaName,
    theme: {
      key: theme.key,
      name: (sector === 5) ? 'The Chrono Nexus' : `${theme.name} - Boss Core`,
      skyColor: (sector === 5) ? 0x0284c7 : 0x070914
    },
    width: 1400,
    height: 450,
    deathZoneY: 480,

    // Starting spawn safely on left platform
    spawn: {
      x: 100,
      y: 360
    },

    // Goal warp gate placed on right side (activated on boss defeat)
    goal: {
      x: 1260,
      y: 340,
      type: 'beacon',
      initiallyHidden: true
    },

    // Boss entity metadata
    boss: {
      x: 880,
      y: 320,
      sectorIndex: sector,
      config: bossMeta
    },

    // Arena Combat Platform Layout
    platforms: [
      // Main arena floor (ground stretch)
      { x: 700, y: 434, width: 1400, height: 32, type: groundType },

      // Left vantage perch
      { x: 220, y: 320, width: 130, height: 20, type: platformType },
      { x: 340, y: 240, width: 120, height: 20, type: platformType },

      // Center high dodging platform
      { x: 680, y: 210, width: 180, height: 20, type: platformType },

      // Secret high observation ledge (Super Jump access)
      { x: 680, y: 110, width: 90, height: 16, type: platformType },

      // Right vantage perches
      { x: 1020, y: 240, width: 120, height: 20, type: theme.platformType },
      { x: 1160, y: 320, width: 130, height: 20, type: theme.platformType }
    ],

    // Mid-arena checkpoint on left vantage perch for fast, safe respawn in boss fight
    checkpoints: [
      { x: 220, y: 292 }
    ],

    // Secret area on the highest perch rewarding Super Jump agility
    secrets: [
      { x: 680, y: 80, width: 80, height: 50, bonusScore: 1000, bonusText: 'ZENITH OVERVIEW DISCOVERED!' }
    ],

    // Arena crystals for score and recovery
    collectibles: [
      { x: 220, y: 270 },
      { x: 340, y: 190 },
      { x: 620, y: 160 },
      { x: 680, y: 160 },
      { x: 740, y: 160 },
      { x: 680, y: 75 }, // Secret cache crystal
      { x: 1020, y: 190 },
      { x: 1160, y: 270 },
      { x: 480, y: 380 },
      { x: 880, y: 380 }
    ],

    // Power-up placed on center high perch to reward agility during battle
    powerUps: [
      { x: 680, y: 170, type: theme.powerUp || 'AEGIS_CORE' }
    ],

    // No minion enemies in boss arena; the Boss is the sole encounter
    enemies: [],

    decorations: createSectorDecorations(sector, 1400, 10, true)
  };
}

/**
 * Generates Sublevels 2 through 9 for a sector with procedural scaling
 * @param {number} sector 1 to 6
 * @param {number} subLevel 2 to 9
 * @returns {object} Level layout data
 */
export function createSubLevelData(sector = 1, subLevel = 2) {
  const theme = SECTOR_THEMES[sector] || SECTOR_THEMES[1];
  const worldWidth = 2400 + (subLevel * 80);

  let groundType = theme.groundType;
  let platformType = theme.platformType;
  let levelTitle = `${theme.sectorName} • STAGE ${subLevel}/10`;
  let themeName = theme.name;

  if (sector === 5) {
    const epoch = ZENITH_EPOCHS[subLevel] || ZENITH_EPOCHS[1];
    groundType = epoch.groundType;
    platformType = epoch.platformType;
    levelTitle = epoch.title;
    themeName = epoch.name;
  }

  // Platforms, Obstacles & Mechanics containers
  const platforms = [
    // Entrance runway
    { x: 190, y: 434, width: 380, height: 32, type: groundType }
  ];
  const movingPlatforms = [];
  const fallingPlatforms = [];
  const gravityZones = [];
  const launchPads = [];
  const hazardZones = [];
  const energyGates = [];

  // Determine hazard texture based on sector theme
  const hazardTex = (sector === 4) ? 'hazard_lava' : (sector === 6 ? 'cactus' : 'hazard_lava');

  // Build completely distinct course geometry and obstacle profiles based on subLevel
  if (subLevel === 2) {
    // STAGE 2: "Staggered Steppes & Floating Shuttles"
    platforms.push(
      { x: 490, y: 370, width: 140, height: 20, type: platformType },
      { x: 710, y: 310, width: 130, height: 20, type: platformType },
      { x: 940, y: 250, width: 140, height: 20, type: platformType },
      { x: 1220, y: 230, width: 220, height: 20, type: platformType },
      { x: 1520, y: 290, width: 130, height: 20, type: platformType },
      { x: 1760, y: 350, width: 140, height: 20, type: platformType },
      { x: 2020, y: 370, width: 150, height: 20, type: platformType },
      { x: worldWidth - 160, y: 350, width: 220, height: 24, type: platformType }
    );
    movingPlatforms.push(
      { x: 1070, y: 260, width: 92, height: 20, rangeX: 70, rangeY: 0, speed: 55 },
      { x: 1370, y: 260, width: 92, height: 20, rangeX: 70, rangeY: 0, speed: 60 }
    );
    gravityZones.push(
      { x: 600, y: 340, width: 200, height: 160, gravityScale: 0.35 }
    );
  } else if (subLevel === 3) {
    // STAGE 3: "Sky High Causeway & Gravitational Anomalies"
    platforms.push(
      { x: 450, y: 380, width: 110, height: 20, type: platformType },
      { x: 670, y: 250, width: 120, height: 20, type: platformType },
      { x: 960, y: 220, width: 140, height: 20, type: platformType },
      { x: 1260, y: 200, width: 160, height: 20, type: platformType },
      { x: 1560, y: 220, width: 140, height: 20, type: platformType },
      { x: 1840, y: 260, width: 120, height: 20, type: platformType },
      { x: 2080, y: 340, width: 130, height: 20, type: platformType },
      { x: worldWidth - 160, y: 330, width: 200, height: 24, type: platformType }
    );
    launchPads.push(
      { x: 450, y: 368, force: -560 },
      { x: 2080, y: 328, force: -540 }
    );
    gravityZones.push(
      { x: 960, y: 180, width: 220, height: 160, gravityScale: 0.35 },
      { x: 1560, y: 180, width: 220, height: 160, gravityScale: 0.35 }
    );
  } else if (subLevel === 4) {
    // STAGE 4: "Crumbling Pillars & Hazard Chasms"
    platforms.push(
      { x: 500, y: 370, width: 110, height: 20, type: platformType },
      { x: 740, y: 330, width: 110, height: 20, type: platformType },
      { x: 1150, y: 280, width: 120, height: 20, type: platformType },
      { x: 1540, y: 300, width: 120, height: 20, type: platformType },
      { x: 1940, y: 350, width: 130, height: 20, type: platformType },
      { x: worldWidth - 160, y: 340, width: 200, height: 24, type: platformType }
    );
    fallingPlatforms.push(
      { x: 620, y: 350, width: 88, height: 20, delay: 320, respawnDelay: 2500 },
      { x: 940, y: 300, width: 90, height: 20, delay: 300, respawnDelay: 2500 },
      { x: 1340, y: 290, width: 90, height: 20, delay: 300, respawnDelay: 2500 },
      { x: 1740, y: 320, width: 90, height: 20, delay: 320, respawnDelay: 2500 }
    );
    hazardZones.push(
      { x: 800, y: 442, width: 320, height: 24, texture: hazardTex },
      { x: 1480, y: 442, width: 340, height: 24, texture: hazardTex }
    );
  } else if (subLevel === 5) {
    // STAGE 5: "Zigzag Laser Citadel & Energy Barricades"
    platforms.push(
      { x: 480, y: 390, width: 180, height: 20, type: platformType },
      { x: 770, y: 390, width: 180, height: 20, type: platformType },
      { x: 1080, y: 300, width: 200, height: 20, type: platformType },
      { x: 1400, y: 300, width: 200, height: 20, type: platformType },
      { x: 1720, y: 220, width: 180, height: 20, type: platformType },
      { x: 2020, y: 220, width: 180, height: 20, type: platformType },
      { x: 2320, y: 310, width: 140, height: 20, type: platformType },
      { x: worldWidth - 150, y: 340, width: 200, height: 24, type: platformType }
    );
    energyGates.push(
      { x: 620, y: 330, activeTime: 1800, inactiveTime: 1600, initialActive: true },
      { x: 1240, y: 240, activeTime: 1600, inactiveTime: 1600, initialActive: false },
      { x: 1860, y: 160, activeTime: 1900, inactiveTime: 1500, initialActive: true }
    );
  } else if (subLevel === 6) {
    // STAGE 6: "The Canyon Mesa & Outlaw Ambush"
    platforms.push(
      { x: 460, y: 410, width: 170, height: 24, type: platformType },
      { x: 720, y: 250, width: 130, height: 20, type: platformType },
      { x: 980, y: 340, width: 160, height: 20, type: platformType },
      { x: 1260, y: 240, width: 140, height: 20, type: platformType },
      { x: 1560, y: 410, width: 180, height: 24, type: platformType },
      { x: 1860, y: 280, width: 150, height: 20, type: platformType },
      { x: 2180, y: 360, width: 160, height: 20, type: platformType },
      { x: worldWidth - 160, y: 340, width: 220, height: 24, type: platformType }
    );
    movingPlatforms.push(
      { x: 1120, y: 290, width: 90, height: 20, rangeX: 65, rangeY: 0, speed: 52 }
    );
    hazardZones.push(
      { x: 460, y: 396, width: 34, height: 20, type: 'cactus', texture: 'scenery_cactus_small' },
      { x: 1560, y: 396, width: 34, height: 20, type: 'cactus', texture: 'scenery_cactus_small' }
    );
  } else if (subLevel === 7) {
    // STAGE 7: "Synchronized Elevators & Crumbling Bridges"
    platforms.push(
      { x: 500, y: 380, width: 120, height: 20, type: platformType },
      { x: 840, y: 210, width: 150, height: 20, type: platformType },
      { x: 1120, y: 370, width: 130, height: 20, type: platformType },
      { x: 1360, y: 190, width: 150, height: 20, type: platformType },
      { x: 1600, y: 370, width: 130, height: 20, type: platformType },
      { x: 1860, y: 210, width: 150, height: 20, type: platformType },
      { x: 2140, y: 330, width: 140, height: 20, type: platformType },
      { x: worldWidth - 150, y: 320, width: 200, height: 24, type: platformType }
    );
    movingPlatforms.push(
      { x: 670, y: 300, width: 88, height: 20, rangeX: 0, rangeY: 75, speed: 55 },
      { x: 1480, y: 290, width: 88, height: 20, rangeX: 0, rangeY: 75, speed: 55 }
    );
    gravityZones.push(
      { x: 670, y: 285, width: 250, height: 210, gravityScale: 0.32 },
      { x: 1480, y: 275, width: 250, height: 210, gravityScale: 0.32 },
      { x: 1730, y: 285, width: 200, height: 210, gravityScale: 0.32 }
    );
    fallingPlatforms.push(
      { x: 980, y: 280, width: 86, height: 20, delay: 300, respawnDelay: 2400 },
      { x: 1720, y: 280, width: 86, height: 20, delay: 300, respawnDelay: 2400 }
    );
    launchPads.push(
      { x: 1120, y: 358, force: -580 }
    );
    hazardZones.push(
      { x: 1360, y: 442, width: 320, height: 24, texture: hazardTex }
    );
  } else if (subLevel === 8) {
    // STAGE 8: "Temporal Inversion & High-Voltage Spire"
    platforms.push(
      { x: 480, y: 380, width: 120, height: 20, type: platformType },
      { x: 720, y: 310, width: 110, height: 20, type: platformType },
      { x: 960, y: 240, width: 110, height: 20, type: platformType },
      { x: 1250, y: 160, width: 180, height: 20, type: platformType }, // High Apex
      { x: 1540, y: 240, width: 110, height: 20, type: platformType },
      { x: 1780, y: 310, width: 110, height: 20, type: platformType },
      { x: 2060, y: 370, width: 130, height: 20, type: platformType },
      { x: worldWidth - 150, y: 340, width: 200, height: 24, type: platformType }
    );
    energyGates.push(
      { x: 720, y: 250, activeTime: 1600, inactiveTime: 1500, initialActive: true },
      { x: 1780, y: 250, activeTime: 1500, inactiveTime: 1600, initialActive: false }
    );
    gravityZones.push(
      { x: 1250, y: 130, width: 260, height: 180, gravityScale: 0.3 }
    );
    fallingPlatforms.push(
      { x: 840, y: 270, width: 80, height: 20, delay: 280, respawnDelay: 2200 },
      { x: 1660, y: 270, width: 80, height: 20, delay: 280, respawnDelay: 2200 }
    );
  } else {
    // STAGE 9: "Citadel Approach - The Ultimate Gauntlet (3200px Marathon)"
    platforms.push(
      { x: 460, y: 390, width: 130, height: 20, type: platformType },
      { x: 700, y: 340, width: 120, height: 20, type: platformType },
      { x: 990, y: 280, width: 130, height: 20, type: platformType },
      { x: 1320, y: 220, width: 140, height: 20, type: platformType },
      { x: 1640, y: 310, width: 130, height: 20, type: platformType },
      { x: 1980, y: 220, width: 140, height: 20, type: platformType },
      { x: 2320, y: 330, width: 130, height: 20, type: platformType },
      { x: 2660, y: 250, width: 130, height: 20, type: platformType },
      { x: worldWidth - 160, y: 330, width: 220, height: 24, type: platformType }
    );
    movingPlatforms.push(
      { x: 840, y: 310, width: 90, height: 20, rangeX: 70, rangeY: 0, speed: 60 },
      { x: 1480, y: 270, width: 90, height: 20, rangeX: 0, rangeY: 65, speed: 52 },
      { x: 2160, y: 270, width: 90, height: 20, rangeX: 75, rangeY: 0, speed: 65 }
    );
    fallingPlatforms.push(
      { x: 1150, y: 290, width: 84, height: 20, delay: 280, respawnDelay: 2100 },
      { x: 1810, y: 270, width: 84, height: 20, delay: 280, respawnDelay: 2100 },
      { x: 2490, y: 300, width: 84, height: 20, delay: 280, respawnDelay: 2100 }
    );
    launchPads.push(
      { x: 700, y: 328, force: -580 },
      { x: 2320, y: 318, force: -580 }
    );
    hazardZones.push(
      { x: 1150, y: 442, width: 340, height: 24, texture: hazardTex },
      { x: 2490, y: 442, width: 340, height: 24, texture: hazardTex }
    );
    energyGates.push(
      { x: 990, y: 210, activeTime: 1600, inactiveTime: 1400, initialActive: true },
      { x: 1980, y: 150, activeTime: 1400, inactiveTime: 1500, initialActive: false }
    );
  }

  // Collectibles placed where the player is trying to go to:
  // 1. Runway start line leading into the sector
  // 2. Walkable surfaces atop platforms
  // 3. Jump arcs connecting consecutive platform ledges
  // 4. Approach leading into the goal beacon
  const collectibles = [];

  // Runway introduction crystals (player running start)
  collectibles.push({ x: 200, y: 390 });
  collectibles.push({ x: 320, y: 380 });

  // Crystals atop platforms and in the jump arcs between them
  for (let i = 0; i < platforms.length; i++) {
    const cur = platforms[i];
    if (i > 0) {
      collectibles.push({
        x: cur.x,
        y: cur.y - Math.round(cur.height / 2) - 30
      });

      if (cur.width >= 120 && i < platforms.length - 1) {
        collectibles.push({
          x: cur.x + Math.round(cur.width * 0.28),
          y: cur.y - Math.round(cur.height / 2) - 30
        });
      }
    }

    // Jump arc connecting current platform to next platform
    if (i >= 1 && i < platforms.length - 1) {
      const next = platforms[i + 1];
      const midX = Math.round((cur.x + next.x) / 2);
      const apexY = Math.round(Math.min(cur.y, next.y) - 45);
      collectibles.push({ x: midX, y: apexY });
    }
  }

  // Final ascent directly into the Warp Gate / Goal Beacon
  const goalPlat = platforms[platforms.length - 1];
  if (goalPlat) {
    collectibles.push({ x: goalPlat.x - 30, y: goalPlat.y - 32 });
    collectibles.push({ x: goalPlat.x + 20, y: goalPlat.y - 55 });
  }

  // Secret area reachable via Super Jump on high ledge
  const secretX = Math.round(worldWidth * 0.68);
  platforms.push({ x: secretX, y: 120, width: 80, height: 16, type: platformType });
  collectibles.push({ x: secretX - 20, y: 85 });
  collectibles.push({ x: secretX + 20, y: 85 });

  // Mid-course checkpoint grounded securely on a solid reachable platform
  const midIndex = Math.floor(platforms.length / 2);
  const midPlat = platforms[midIndex] || platforms[1] || platforms[0];
  const checkpointY = midPlat.y - Math.round((midPlat.height || 20) / 2) - 17;
  const checkpoints = [
    { x: midPlat.x, y: checkpointY }
  ];

  const secrets = [
    { x: secretX, y: 95, width: 70, height: 60, bonusScore: 500, bonusText: 'ANCIENT SECRET CACHE!' }
  ];

  // Enemies (dynamic small enemy archetypes & sector guardians)
  const enemies = [];
  const enemyCount = 4 + Math.floor(subLevel / 2);
  for (let e = 0; e < enemyCount; e++) {
    const ex = Math.round(420 + (e * (worldWidth - 720) / enemyCount));
    const ey = 390 - ((e % 3) * 60);
    let enemyType;
    if (e === 0) {
      enemyType = theme.primaryEnemy;
    } else if (e === 1) {
      enemyType = 'SMALL_WALKER';
    } else if (e === 2) {
      enemyType = 'SMALL_FLYER';
    } else if (e === 3) {
      enemyType = (subLevel >= 4) ? 'CHARGER' : 'FAST_ENEMY';
    } else if (e === 4) {
      enemyType = (subLevel >= 5) ? 'SHIELDED_ENEMY' : theme.secondaryEnemy;
    } else if (e === 5) {
      enemyType = (subLevel >= 7) ? 'MINI_ELITE' : 'FAST_ENEMY';
    } else {
      enemyType = (e % 2 === 0) ? theme.primaryEnemy : theme.secondaryEnemy;
    }
    enemies.push({ x: ex, y: ey, type: enemyType });
  }

  // Power-Ups (1 or 2 per level)
  const powerUps = [
    { x: Math.round(worldWidth * 0.45), y: 210, type: theme.powerUp }
  ];
  if (subLevel >= 5) {
    powerUps.push({ x: Math.round(worldWidth * 0.78), y: 230, type: 'AEGIS_CORE' });
  }

  return {
    id: `level_${sector}_${subLevel}`,
    sectorIndex: sector,
    subLevel,
    name: levelTitle,
    theme: {
      key: theme.key,
      name: themeName,
      skyColor: (sector === 5) ? 0x0284c7 : 0x090d1a
    },
    width: worldWidth,
    height: 450,
    deathZoneY: 480,
    spawn: { x: 80, y: 360 },
    goal: { x: worldWidth - 100, y: 310, type: 'beacon' },
    platforms,
    collectibles,
    enemies,
    powerUps,
    checkpoints,
    secrets,
    movingPlatforms,
    fallingPlatforms,
    gravityZones,
    launchPads,
    hazardZones,
    energyGates,
    decorations: createSectorDecorations(sector, worldWidth, subLevel, false)
  };
}

// Canonical baseline levels for Sublevel 1 of each sector
const BASELINE_LEVELS = [
  LEVEL_1_DATA,
  LEVEL_2_DATA,
  LEVEL_3_DATA,
  LEVEL_4_DATA,
  LEVEL_5_DATA,
  LEVEL_6_DATA
];

/**
 * Primary Level Resolver
 * Resolves level data for any (sector, subLevel) combination (6 sectors x 10 levels = 60 levels total).
 * Level 10 of each sector is guaranteed to be the Final Boss encounter arena.
 *
 * @param {number|string} sectorIndexOrId Sector (1-6) or Level ID (e.g. 'level_1', 'level_1_10')
 * @param {number} [subLevel=1] Sublevel (1-10)
 * @returns {object} Level layout data
 */
export function getSectorLevelData(sectorIndexOrId = 1, subLevel = 1) {
  // Handle string ID lookup
  if (typeof sectorIndexOrId === 'string') {
    const parts = sectorIndexOrId.replace('level_', '').split('_');
    const s = parseInt(parts[0], 10) || 1;
    const sub = parts.length > 1 ? parseInt(parts[1], 10) : subLevel;
    return getSectorLevelData(s, sub);
  }

  const s = Math.max(1, Math.min(6, sectorIndexOrId || 1));
  const sub = Math.max(1, Math.min(10, subLevel || 1));

  // Level 1 of each sector uses baseline hand-crafted maps
  if (sub === 1) {
    const base = BASELINE_LEVELS[s - 1] || LEVEL_1_DATA;
    return {
      ...base,
      sectorIndex: s,
      subLevel: 1
    };
  }

  // Level 10 of each sector is the dedicated Final Boss Level
  if (sub === 10) {
    return createBossArenaData(s);
  }

  // Sublevels 2 to 9
  return createSubLevelData(s, sub);
}
