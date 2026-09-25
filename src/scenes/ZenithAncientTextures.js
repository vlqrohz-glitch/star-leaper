/**
 * ZenithAncientTextures.js
 * Generates rich, authentic procedural textures for the Zenith Ruins ancient epochs:
 * 1. Dynamic 1-Minute Day/Sunset/Night Sky System (Sun, Moon, Clouds, Starfield)
 * 2. 10 Ancient Epoch Ground & Platform Tilesets (Greek, Caveman, Viking, Aztec, Victorian, Ottoman, Nomad, Egypt, Rome, Chrono Nexus)
 * 3. 10 Epoch Architectural Scenery & Landmark Props
 * 4. 10 Epoch Character POIs & Encampments
 */

export function generateZenithAncientTextures(scene) {
  /* =========================================================================
     1. DYNAMIC SKY SYSTEM ASSETS (SUN, MOON, CLOUDS, STARFIELD)
     ========================================================================= */
  // A. Radiant Sun with Solar Flare Corona (48x48)
  const sunG = scene.make.graphics({ x: 0, y: 0, add: false });
  // Outer soft golden halo
  sunG.fillStyle(0xfef08a, 0.35);
  sunG.fillCircle(24, 24, 23);
  sunG.fillStyle(0xfacc15, 0.65);
  sunG.fillCircle(24, 24, 18);
  // Corona Rays (8 points)
  for (let r = 0; r < 8; r++) {
    const angle = (r / 8) * Math.PI * 2;
    const x1 = 24 + Math.cos(angle - 0.25) * 14;
    const y1 = 24 + Math.sin(angle - 0.25) * 14;
    const x2 = 24 + Math.cos(angle + 0.25) * 14;
    const y2 = 24 + Math.sin(angle + 0.25) * 14;
    const tipX = 24 + Math.cos(angle) * 23;
    const tipY = 24 + Math.sin(angle) * 23;
    sunG.fillStyle(0xfbbf24, 0.9);
    sunG.fillTriangle(x1, y1, tipX, tipY, x2, y2);
  }
  // Solid Solar Disc
  sunG.fillStyle(0xfacc15, 1);
  sunG.fillCircle(24, 24, 13);
  // White-hot core
  sunG.fillStyle(0xffffff, 0.95);
  sunG.fillCircle(24, 24, 7);
  sunG.generateTexture('zenith_sun', 48, 48);
  sunG.destroy();

  // B. Celestial Crescent Moon with Lunar Aura (36x36)
  const moonG = scene.make.graphics({ x: 0, y: 0, add: false });
  // Lunar glow aura
  moonG.fillStyle(0x38bdf8, 0.25);
  moonG.fillCircle(18, 18, 17);
  moonG.fillStyle(0xe2e8f0, 0.4);
  moonG.fillCircle(18, 18, 14);
  // Silver crescent body
  moonG.fillStyle(0xf8fafc, 1);
  moonG.fillCircle(18, 18, 12);
  // Dark cutout to form elegant crescent
  moonG.fillStyle(0x0f172a, 1);
  moonG.fillCircle(23, 15, 10);
  // Lunar detail craters on illuminated edge
  moonG.fillStyle(0xcbd5e1, 0.8);
  moonG.fillCircle(12, 16, 1.8);
  moonG.fillCircle(14, 22, 1.4);
  moonG.fillCircle(17, 25, 1.2);
  moonG.generateTexture('zenith_moon', 36, 36);
  moonG.destroy();

  // C. Large Drifting Cumulus Cloud (96x36)
  const cloudLG = scene.make.graphics({ x: 0, y: 0, add: false });
  // Underside shadow puff
  cloudLG.fillStyle(0xe2e8f0, 0.85);
  cloudLG.fillRoundedRect(6, 14, 84, 18, 9);
  cloudLG.fillCircle(30, 18, 16);
  cloudLG.fillCircle(50, 16, 18);
  cloudLG.fillCircle(70, 19, 14);
  // Bright white sunlit cloud top
  cloudLG.fillStyle(0xffffff, 0.96);
  cloudLG.fillRoundedRect(8, 10, 80, 18, 9);
  cloudLG.fillCircle(28, 14, 14);
  cloudLG.fillCircle(48, 12, 16);
  cloudLG.fillCircle(68, 15, 12);
  cloudLG.generateTexture('zenith_cloud_large', 96, 36);
  cloudLG.destroy();

  // D. Small Wispy Cloud (64x24)
  const cloudSG = scene.make.graphics({ x: 0, y: 0, add: false });
  cloudSG.fillStyle(0xe2e8f0, 0.8);
  cloudSG.fillRoundedRect(4, 8, 56, 14, 7);
  cloudSG.fillStyle(0xffffff, 0.95);
  cloudSG.fillRoundedRect(6, 6, 52, 13, 6);
  cloudSG.fillCircle(24, 8, 9);
  cloudSG.fillCircle(40, 7, 10);
  cloudSG.generateTexture('zenith_cloud_small', 64, 24);
  cloudSG.destroy();

  // E. Midnight Sky Starfield Tile (128x128)
  const starG = scene.make.graphics({ x: 0, y: 0, add: false });
  // Varied celestial stars
  const stars = [
    { x: 12, y: 18, s: 2, c: 0xffffff },
    { x: 45, y: 32, s: 1.5, c: 0x38bdf8 },
    { x: 78, y: 14, s: 2.5, c: 0xfef08a },
    { x: 110, y: 28, s: 1.5, c: 0xffffff },
    { x: 25, y: 64, s: 2, c: 0xc084fc },
    { x: 60, y: 80, s: 3, c: 0xffffff },
    { x: 92, y: 56, s: 1.5, c: 0x67e8f9 },
    { x: 118, y: 92, s: 2, c: 0xfde047 },
    { x: 18, y: 112, s: 1.5, c: 0xffffff },
    { x: 50, y: 120, s: 2, c: 0x38bdf8 },
    { x: 82, y: 104, s: 2.5, c: 0xffffff },
    { x: 105, y: 118, s: 1.5, c: 0xa855f7 }
  ];
  stars.forEach(st => {
    starG.fillStyle(st.c, 0.9);
    starG.fillCircle(st.x, st.y, st.s);
    if (st.s >= 2.5) {
      // Cross starburst
      starG.fillStyle(0xffffff, 0.7);
      starG.fillRect(st.x - 3, st.y - 0.5, 7, 1);
      starG.fillRect(st.x - 0.5, st.y - 3, 1, 7);
    }
  });
  starG.generateTexture('zenith_sky_starfield', 128, 128);
  starG.destroy();

  /* =========================================================================
     2. ANCIENT CIVILIZATIONS GROUND & PLATFORM TILESETS (EPOCHS 1 - 10)
     ========================================================================= */

  // Helper to generate paired ground (32x32) and platform (96x20)
  const makeTileset = (name, drawGround, drawPlat) => {
    const gG = scene.make.graphics({ x: 0, y: 0, add: false });
    drawGround(gG);
    gG.generateTexture(`ground_ruins_${name}`, 32, 32);
    gG.destroy();

    const pG = scene.make.graphics({ x: 0, y: 0, add: false });
    drawPlat(pG);
    pG.generateTexture(`platform_ruins_${name}`, 96, 20);
    pG.destroy();
  };

  // 1. GREEK (White Pentelic Marble & Gold Meander Trim)
  makeTileset('greek',
    (g) => {
      g.fillStyle(0xf1f5f9, 1); // White marble block
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0xfacc15, 1); // Polished gold top trim
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0xe2e8f0, 1);
      g.fillRect(2, 6, 28, 24);
      // Greek key meander lines
      g.lineStyle(1.5, 0x0284c7, 0.9);
      g.strokeRect(6, 10, 20, 14);
      g.fillStyle(0xf59e0b, 1);
      g.fillRect(14, 15, 4, 4);
    },
    (p) => {
      p.fillStyle(0xf8fafc, 1);
      p.fillRoundedRect(0, 0, 96, 20, 4);
      p.fillStyle(0xfacc15, 1); // Gold crest
      p.fillRect(0, 0, 96, 3.5);
      p.fillStyle(0x0284c7, 0.85); // Mediterranean cyan fluting
      p.fillRect(16, 16, 64, 2.5);
    }
  );

  // 2. CAVEMAN (Primal Mossy Dark Slate & Mammoth Ivory Strata)
  makeTileset('caveman',
    (g) => {
      g.fillStyle(0x1c1917, 1); // Dark primal stone
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x15803d, 1); // Primeval moss top
      g.fillRect(0, 0, 32, 4.5);
      g.fillStyle(0x292524, 1);
      g.fillRect(2, 6, 28, 24);
      // Rough cracked stone fractures
      g.fillStyle(0x44403c, 1);
      g.fillRect(4, 12, 14, 3);
      g.fillRect(16, 20, 12, 3);
      g.fillStyle(0xfef3c7, 0.85); // Ivory bone embedded
      g.fillRect(8, 22, 6, 2);
    },
    (p) => {
      p.fillStyle(0x292524, 1);
      p.fillRoundedRect(0, 0, 96, 20, 4);
      p.fillStyle(0x15803d, 1); // Mossy surface
      p.fillRect(0, 0, 96, 4);
      p.fillStyle(0xfef3c7, 0.9); // Bone ledge binding
      p.fillRect(20, 16, 56, 2.5);
    }
  );

  // 3. VIKING (Weathered Nordic Pine Planks & Iron Studs)
  makeTileset('viking',
    (g) => {
      g.fillStyle(0x451a03, 1); // Deep timber core
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x92400e, 1); // Planed pine planks
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0x78350f, 1);
      g.fillRect(2, 6, 28, 24);
      // Vertical plank seams and iron rivet heads
      g.fillStyle(0x334155, 1);
      g.fillRect(6, 12, 2.5, 2.5);
      g.fillRect(24, 12, 2.5, 2.5);
      g.fillRect(6, 24, 2.5, 2.5);
      g.fillRect(24, 24, 2.5, 2.5);
      g.fillStyle(0x451a03, 1);
      g.fillRect(15, 6, 2, 24);
    },
    (p) => {
      p.fillStyle(0x78350f, 1);
      p.fillRoundedRect(0, 0, 96, 20, 3);
      p.fillStyle(0xb45309, 1);
      p.fillRect(0, 0, 96, 3.5);
      p.fillStyle(0x334155, 1); // Iron bracing band
      p.fillRect(24, 16, 48, 2.5);
    }
  );

  // 4. AZTEC (Carved Volcanic Basalt & Glowing Turquoise Inlays)
  makeTileset('aztec',
    (g) => {
      g.fillStyle(0x18181b, 1); // Volcanic obsidian rock
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x06b6d4, 1); // Radiant turquoise crest
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0x27272a, 1);
      g.fillRect(2, 6, 28, 24);
      // Mesoamerican stepped glyph
      g.fillStyle(0xf59e0b, 1); // Sun gold
      g.fillRect(8, 12, 16, 3);
      g.fillRect(11, 17, 10, 3);
      g.fillRect(14, 22, 4, 3);
    },
    (p) => {
      p.fillStyle(0x27272a, 1);
      p.fillRoundedRect(0, 0, 96, 20, 4);
      p.fillStyle(0x06b6d4, 1); // Turquoise sun trim
      p.fillRect(0, 0, 96, 3.5);
      p.fillStyle(0xf59e0b, 0.9);
      p.fillRect(24, 16, 48, 2.5);
    }
  );

  // 5. VICTORIAN (London Cobblestones, Cast-Iron & Brass Gears)
  makeTileset('victorian',
    (g) => {
      g.fillStyle(0x0f172a, 1); // Dark cast-iron base
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0x475569, 1); // Polished iron crest
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0x1e293b, 1);
      g.fillRect(2, 6, 28, 24);
      // Cobblestone paving pattern
      g.lineStyle(1, 0x334155, 1);
      g.strokeRect(4, 9, 11, 8);
      g.strokeRect(17, 9, 11, 8);
      g.strokeRect(10, 19, 12, 8);
      // Brass rivet accent
      g.fillStyle(0xd97706, 1);
      g.fillRect(25, 23, 3, 3);
    },
    (p) => {
      p.fillStyle(0x1e293b, 1);
      p.fillRoundedRect(0, 0, 96, 20, 3);
      p.fillStyle(0x64748b, 1);
      p.fillRect(0, 0, 96, 3.5);
      p.fillStyle(0xd97706, 0.9); // Polished brass pipe
      p.fillRect(18, 16, 60, 2.5);
    }
  );

  // 6. OTTOMAN (Iznik Glazed Ceramic Blue Tile & Golden Crescent)
  makeTileset('ottoman',
    (g) => {
      g.fillStyle(0x0369a1, 1); // Cobalt blue ceramic base
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0xfacc15, 1); // Gilded gold top rim
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0x0284c7, 1);
      g.fillRect(2, 6, 28, 24);
      // Iznik arabesque geometric star
      g.fillStyle(0xffffff, 1);
      g.fillRect(10, 12, 12, 12);
      g.fillStyle(0x0369a1, 1);
      g.fillRect(12, 14, 8, 8);
      g.fillStyle(0xfacc15, 1);
      g.fillRect(14, 16, 4, 4);
    },
    (p) => {
      p.fillStyle(0x0284c7, 1);
      p.fillRoundedRect(0, 0, 96, 20, 4);
      p.fillStyle(0xfacc15, 1); // Gold crest
      p.fillRect(0, 0, 96, 3.5);
      p.fillStyle(0xffffff, 0.9); // White Iznik lace
      p.fillRect(20, 16, 56, 2.5);
    }
  );

  // 7. NOMAD (Sunbaked Steppe Sandstone & Woven Kilim Fringe)
  makeTileset('nomad',
    (g) => {
      g.fillStyle(0x78350f, 1); // Earthy red clay
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0xb45309, 1); // Golden dune crest
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0x92400e, 1);
      g.fillRect(2, 6, 28, 24);
      // Woven Persian rug diamond pattern
      g.fillStyle(0xb91c1c, 1); // Crimson weave
      g.fillRect(6, 12, 20, 12);
      g.fillStyle(0xfde047, 1); // Gold diamond
      g.fillRect(12, 14, 8, 8);
      g.fillStyle(0x1e3a8a, 1); // Lapis center
      g.fillRect(14, 16, 4, 4);
    },
    (p) => {
      p.fillStyle(0x92400e, 1);
      p.fillRoundedRect(0, 0, 96, 20, 4);
      p.fillStyle(0xf59e0b, 1);
      p.fillRect(0, 0, 96, 3.5);
      p.fillStyle(0xb91c1c, 0.9); // Crimson tapestry border
      p.fillRect(18, 16, 60, 2.5);
    }
  );

  // 8. EGYPTIAN (Golden Giza Limestone & Hieroglyphic Cartouches)
  makeTileset('egypt',
    (g) => {
      g.fillStyle(0x78350f, 1);
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0xf59e0b, 1); // Gilded pyramidion gold
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0xb45309, 1); // Sunlit limestone
      g.fillRect(2, 6, 28, 24);
      // Royal hieroglyphic eye/ankh
      g.fillStyle(0x1e3a8a, 1); // Lapis lazuli cartouche
      g.fillRoundedRect(7, 10, 18, 14, 3);
      g.fillStyle(0xfde047, 1); // Golden glyphs
      g.fillRect(11, 13, 10, 2);
      g.fillRect(15, 16, 2, 6);
    },
    (p) => {
      p.fillStyle(0xb45309, 1);
      p.fillRoundedRect(0, 0, 96, 20, 4);
      p.fillStyle(0xfacc15, 1);
      p.fillRect(0, 0, 96, 3.5);
      p.fillStyle(0x1d4ed8, 0.9); // Lapis lazuli ribbon
      p.fillRect(20, 16, 56, 2.5);
    }
  );

  // 9. ROMAN (Imperial Travertine & SPQR Crimson Eagle Brick)
  makeTileset('roman',
    (g) => {
      g.fillStyle(0x450a0a, 1); // Imperial red brick core
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0xe2e8f0, 1); // Travertine marble crest
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0x7f1d1d, 1);
      g.fillRect(2, 6, 28, 24);
      // Golden laurel / Roman arch detail
      g.lineStyle(1.5, 0xfacc15, 0.9);
      g.strokeCircle(16, 17, 6);
      g.fillStyle(0xfacc15, 1);
      g.fillRect(14, 15, 4, 4);
    },
    (p) => {
      p.fillStyle(0xe2e8f0, 1);
      p.fillRoundedRect(0, 0, 96, 20, 4);
      p.fillStyle(0xb91c1c, 1); // Imperial crimson crest
      p.fillRect(0, 0, 96, 3.5);
      p.fillStyle(0xfacc15, 0.9); // Golden laurel line
      p.fillRect(16, 16, 64, 2.5);
    }
  );

  // 10. CHRONO NEXUS (Cosmic Obsidian & Iridescent Time Vectors)
  makeTileset('chrono',
    (g) => {
      g.fillStyle(0x020617, 1); // Cosmic time void
      g.fillRect(0, 0, 32, 32);
      g.fillStyle(0xfacc15, 1); // Chronal gold crest
      g.fillRect(0, 0, 32, 4);
      g.fillStyle(0x0f172a, 1);
      g.fillRect(2, 6, 28, 24);
      // Tachyon time rift cross
      g.fillStyle(0xc084fc, 1); // Tachyon violet
      g.fillRect(14, 8, 4, 18);
      g.fillRect(8, 15, 16, 4);
      g.fillStyle(0x38bdf8, 1); // Cyan nexus core
      g.fillRect(13, 14, 6, 6);
    },
    (p) => {
      p.fillStyle(0x0f172a, 1);
      p.fillRoundedRect(0, 0, 96, 20, 4);
      p.fillStyle(0xfacc15, 1); // Gold chronal rim
      p.fillRect(0, 0, 96, 3.5);
      p.fillStyle(0xc084fc, 0.9); // Violet tachyon track
      p.fillRect(20, 16, 56, 2.5);
    }
  );

  /* =========================================================================
     3. ANCIENT CIVILIZATION SCENERY & PROPS (EPOCHS 1 - 10)
     ========================================================================= */

  // 1. Greek Fluted Marble Column (32x70)
  const grkColG = scene.make.graphics({ x: 0, y: 0, add: false });
  grkColG.fillStyle(0xf1f5f9, 1);
  grkColG.fillRect(8, 12, 16, 50); // Shaft
  // Fluting shadows
  grkColG.fillStyle(0xcbd5e1, 1);
  grkColG.fillRect(11, 12, 2, 50);
  grkColG.fillRect(15, 12, 2, 50);
  grkColG.fillRect(19, 12, 2, 50);
  // Capital & Base
  grkColG.fillStyle(0xfacc15, 1); // Gold trim
  grkColG.fillRect(4, 6, 24, 6);
  grkColG.fillRect(4, 62, 24, 6);
  grkColG.generateTexture('scenery_greek_column', 32, 70);
  grkColG.destroy();

  // 2. Caveman Primitive Campfire (28x28)
  const cFireG = scene.make.graphics({ x: 0, y: 0, add: false });
  // Burning logs
  cFireG.fillStyle(0x78350f, 1);
  cFireG.fillRect(4, 20, 20, 6);
  // Fiery flames
  cFireG.fillStyle(0xef4444, 0.95);
  cFireG.fillTriangle(6, 20, 14, 4, 22, 20);
  cFireG.fillStyle(0xf59e0b, 1);
  cFireG.fillTriangle(9, 20, 14, 8, 19, 20);
  cFireG.fillStyle(0xfef08a, 1);
  cFireG.fillCircle(14, 16, 4);
  cFireG.generateTexture('scenery_cave_fire', 28, 28);
  cFireG.destroy();

  // 3. Viking Painted Wooden Shield (32x32)
  const vikShdG = scene.make.graphics({ x: 0, y: 0, add: false });
  vikShdG.fillStyle(0x1d4ed8, 1); // Blue quadrant
  vikShdG.fillCircle(16, 16, 14);
  vikShdG.fillStyle(0xfacc15, 1); // Gold rim
  vikShdG.lineStyle(2.5, 0xfacc15, 1);
  vikShdG.strokeCircle(16, 16, 14);
  // Central iron boss
  vikShdG.fillStyle(0x334155, 1);
  vikShdG.fillCircle(16, 16, 5);
  vikShdG.fillStyle(0xffffff, 0.9);
  vikShdG.fillCircle(15, 15, 1.8);
  vikShdG.generateTexture('scenery_viking_shield', 32, 32);
  vikShdG.destroy();

  // 4. Aztec Solar Calendar Disk (36x36)
  const aztDskG = scene.make.graphics({ x: 0, y: 0, add: false });
  aztDskG.fillStyle(0xf59e0b, 1);
  aztDskG.fillCircle(18, 18, 16);
  aztDskG.lineStyle(2, 0x06b6d4, 1); // Turquoise ring
  aztDskG.strokeCircle(18, 18, 13);
  aztDskG.fillStyle(0x18181b, 1);
  aztDskG.fillRect(15, 12, 6, 12);
  aztDskG.fillRect(12, 15, 12, 6);
  aztDskG.fillStyle(0xfacc15, 1);
  aztDskG.fillCircle(18, 18, 4);
  aztDskG.generateTexture('scenery_aztec_sundisk', 36, 36);
  aztDskG.destroy();

  // 5. Victorian Gas Street Lamp (20x56)
  const gasLmpG = scene.make.graphics({ x: 0, y: 0, add: false });
  gasLmpG.fillStyle(0x0f172a, 1); // Black cast-iron post
  gasLmpG.fillRect(8, 16, 4, 38);
  gasLmpG.fillRect(5, 50, 10, 5);
  // Lantern head
  gasLmpG.fillStyle(0x0f172a, 1);
  gasLmpG.fillRect(4, 4, 12, 12);
  // Glowing gas flame
  gasLmpG.fillStyle(0xfacc15, 0.95);
  gasLmpG.fillCircle(10, 10, 4.5);
  gasLmpG.fillStyle(0xffffff, 1);
  gasLmpG.fillCircle(10, 10, 2);
  gasLmpG.generateTexture('scenery_gas_lamp', 20, 56);
  gasLmpG.destroy();

  // 6. Ottoman Minaret Tower (32x80)
  const minG = scene.make.graphics({ x: 0, y: 0, add: false });
  minG.fillStyle(0xf1f5f9, 1); // White limestone spire
  minG.fillRect(10, 24, 12, 54);
  // Balcony gallery
  minG.fillStyle(0x0284c7, 1);
  minG.fillRect(6, 20, 20, 5);
  // Pointed conical roof
  minG.fillStyle(0x0284c7, 1);
  minG.fillTriangle(6, 20, 16, 6, 26, 20);
  // Golden crescent tip
  minG.fillStyle(0xfacc15, 1);
  minG.fillCircle(16, 4, 3);
  minG.generateTexture('scenery_ottoman_minaret', 32, 80);
  minG.destroy();

  // 7. Nomad Steppe Yurt Tent (48x36)
  const yurtG = scene.make.graphics({ x: 0, y: 0, add: false });
  // Felt cylinder base
  yurtG.fillStyle(0xf8fafc, 1);
  yurtG.fillRect(6, 16, 36, 18);
  // Domed roof
  yurtG.fillStyle(0xb45309, 1);
  yurtG.fillRoundedRect(4, 8, 40, 14, 7);
  // Woven crimson doorway
  yurtG.fillStyle(0xb91c1c, 1);
  yurtG.fillRect(20, 20, 8, 14);
  yurtG.generateTexture('scenery_nomad_yurt', 48, 36);
  yurtG.destroy();

  // 8. Egyptian Granite Obelisk (28x84)
  const oblG = scene.make.graphics({ x: 0, y: 0, add: false });
  oblG.fillStyle(0xb45309, 1);
  oblG.fillRect(8, 14, 12, 68);
  // Gold pyramidion cap
  oblG.fillStyle(0xfacc15, 1);
  oblG.fillTriangle(6, 14, 14, 2, 22, 14);
  // Hieroglyphic engraving
  oblG.fillStyle(0x1e3a8a, 0.9);
  oblG.fillRect(12, 24, 4, 3);
  oblG.fillRect(12, 34, 4, 3);
  oblG.fillRect(12, 44, 4, 3);
  oblG.fillRect(12, 54, 4, 3);
  oblG.generateTexture('scenery_egypt_obelisk', 28, 84);
  oblG.destroy();

  // 9. Roman Aqueduct Arches (56x50)
  const aqdG = scene.make.graphics({ x: 0, y: 0, add: false });
  aqdG.fillStyle(0xe2e8f0, 1); // Travertine structure
  aqdG.fillRect(0, 0, 56, 14);
  aqdG.fillRect(2, 14, 12, 34);
  aqdG.fillRect(22, 14, 12, 34);
  aqdG.fillRect(42, 14, 12, 34);
  // Arches cutout
  aqdG.fillStyle(0x991b1b, 1); // Imperial red brick lining
  aqdG.fillRect(14, 14, 8, 4);
  aqdG.fillRect(34, 14, 8, 4);
  aqdG.generateTexture('scenery_roman_aqueduct', 56, 50);
  aqdG.destroy();

  // 10. Temporal Nexus Portal Ring (48x56)
  const portG = scene.make.graphics({ x: 0, y: 0, add: false });
  portG.fillStyle(0x0f172a, 1);
  portG.fillRect(16, 44, 16, 10);
  // Rotating chronal rings
  portG.lineStyle(3, 0xfacc15, 1); // Gold outer ring
  portG.strokeCircle(24, 24, 20);
  portG.lineStyle(2, 0xc084fc, 0.9); // Violet inner ring
  portG.strokeCircle(24, 24, 14);
  // Luminous vortex center
  portG.fillStyle(0x38bdf8, 0.9);
  portG.fillCircle(24, 24, 8);
  portG.fillStyle(0xffffff, 1);
  portG.fillCircle(24, 24, 3);
  portG.generateTexture('scenery_temporal_portal', 48, 56);
  portG.destroy();

  /* =========================================================================
     4. ANCIENT CIVILIZATION CHARACTER POI ENCAMPMENTS (EPOCHS 1 - 10)
     ========================================================================= */

  // 1. Greek Parthenon Citadel (72x72)
  const grkPoiG = scene.make.graphics({ x: 0, y: 0, add: false });
  grkPoiG.fillStyle(0xf1f5f9, 1);
  grkPoiG.fillRect(12, 28, 48, 40);
  // Triangular pediment roof
  grkPoiG.fillStyle(0xfacc15, 1);
  grkPoiG.fillTriangle(8, 28, 36, 6, 64, 28);
  // Spartan Shield & Olympian Torch
  grkPoiG.fillStyle(0xf59e0b, 1);
  grkPoiG.fillCircle(36, 44, 9);
  grkPoiG.fillStyle(0xef4444, 1); // Flame
  grkPoiG.fillCircle(36, 44, 4);
  grkPoiG.generateTexture('poi_greek_parthenon', 72, 72);
  grkPoiG.destroy();

  // 2. Caveman Prehistoric Megalith Den (72x64)
  const cavPoiG = scene.make.graphics({ x: 0, y: 0, add: false });
  cavPoiG.fillStyle(0x292524, 1); // Cave stone arch
  cavPoiG.fillRoundedRect(10, 14, 52, 48, 8);
  cavPoiG.fillStyle(0x1c1917, 1); // Dark cave interior
  cavPoiG.fillCircle(36, 38, 16);
  // Mammoth tusk markers
  cavPoiG.fillStyle(0xfef3c7, 1);
  cavPoiG.fillRect(14, 18, 4, 36);
  cavPoiG.fillRect(54, 18, 4, 36);
  cavPoiG.generateTexture('poi_cave_den', 72, 64);
  cavPoiG.destroy();

  // 3. Viking Longboat Outpost (76x68)
  const vikPoiG = scene.make.graphics({ x: 0, y: 0, add: false });
  vikPoiG.fillStyle(0x78350f, 1); // Ship hull
  vikPoiG.fillRect(10, 36, 56, 24);
  // Dragon head prow
  vikPoiG.fillStyle(0xb45309, 1);
  vikPoiG.fillRect(6, 18, 8, 24);
  // Mast & striped sail
  vikPoiG.fillStyle(0x451a03, 1);
  vikPoiG.fillRect(36, 8, 4, 32);
  vikPoiG.fillStyle(0xef4444, 0.95);
  vikPoiG.fillRect(24, 12, 28, 18);
  vikPoiG.generateTexture('poi_viking_longboat', 76, 68);
  vikPoiG.destroy();

  // 4. Aztec Sun Pyramid Shrine (76x72)
  const aztPoiG = scene.make.graphics({ x: 0, y: 0, add: false });
  aztPoiG.fillStyle(0x27272a, 1);
  // Stepped tiers
  aztPoiG.fillRect(8, 48, 60, 22);
  aztPoiG.fillRect(16, 30, 44, 18);
  aztPoiG.fillRect(24, 16, 28, 14);
  // Golden Sun Altar on top
  aztPoiG.fillStyle(0xfacc15, 1);
  aztPoiG.fillCircle(38, 10, 8);
  aztPoiG.generateTexture('poi_aztec_pyramid', 76, 72);
  aztPoiG.destroy();

  // 5. Victorian Clocktower Foundry (68x80)
  const vicPoiG = scene.make.graphics({ x: 0, y: 0, add: false });
  vicPoiG.fillStyle(0x1e293b, 1); // Brick tower
  vicPoiG.fillRect(16, 18, 36, 60);
  // Clock face
  vicPoiG.fillStyle(0xfef08a, 1);
  vicPoiG.fillCircle(34, 30, 11);
  vicPoiG.fillStyle(0x0f172a, 1);
  vicPoiG.fillRect(33, 22, 2, 8); // Hands
  vicPoiG.fillRect(34, 29, 6, 2);
  // Copper conical roof
  vicPoiG.fillStyle(0x0d9488, 1);
  vicPoiG.fillTriangle(14, 18, 34, 2, 54, 18);
  vicPoiG.generateTexture('poi_victorian_clocktower', 68, 80);
  vicPoiG.destroy();

  // 6. Ottoman Topkapi Bazaar (74x70)
  const ottPoiG = scene.make.graphics({ x: 0, y: 0, add: false });
  ottPoiG.fillStyle(0x0284c7, 1);
  ottPoiG.fillRect(12, 26, 50, 42);
  // Gilded dome roof
  ottPoiG.fillStyle(0xfacc15, 1);
  ottPoiG.fillCircle(37, 24, 18);
  // Crescent finial
  ottPoiG.fillStyle(0xfde047, 1);
  ottPoiG.fillCircle(37, 4, 4);
  ottPoiG.generateTexture('poi_ottoman_bazaar', 74, 70);
  ottPoiG.destroy();

  // 7. Nomad Steppe Caravan Post (72x64)
  const nomPoiG = scene.make.graphics({ x: 0, y: 0, add: false });
  // Felt yurt
  nomPoiG.fillStyle(0xf8fafc, 1);
  nomPoiG.fillRect(12, 26, 48, 34);
  nomPoiG.fillStyle(0xb45309, 1);
  nomPoiG.fillRoundedRect(8, 14, 56, 18, 9);
  // Oasis palm tree alongside
  nomPoiG.fillStyle(0x78350f, 1);
  nomPoiG.fillRect(58, 20, 4, 40);
  nomPoiG.fillStyle(0x16a34a, 1);
  nomPoiG.fillCircle(60, 16, 10);
  nomPoiG.generateTexture('poi_nomad_caravan', 72, 64);
  nomPoiG.destroy();

  // 8. Egyptian Sphinx & Pyramid Vault (76x72)
  const egyPoiG = scene.make.graphics({ x: 0, y: 0, add: false });
  egyPoiG.fillStyle(0xb45309, 1);
  // Great Sphinx body
  egyPoiG.fillRoundedRect(8, 32, 60, 36, 6);
  // Pharaoh head & headdress
  egyPoiG.fillStyle(0xfacc15, 1);
  egyPoiG.fillCircle(50, 24, 12);
  egyPoiG.fillStyle(0x1e3a8a, 1);
  egyPoiG.fillRect(44, 20, 14, 4);
  egyPoiG.generateTexture('poi_egypt_sphinx', 76, 72);
  egyPoiG.destroy();

  // 9. Roman Colosseum Forum (76x72)
  const romPoiG = scene.make.graphics({ x: 0, y: 0, add: false });
  romPoiG.fillStyle(0xe2e8f0, 1); // Travertine amphitheater
  romPoiG.fillRoundedRect(8, 20, 60, 50, 4);
  // Double arcade tiers
  romPoiG.fillStyle(0x7f1d1d, 1); // Crimson arch interiors
  for (let a = 0; a < 4; a++) {
    romPoiG.fillRect(14 + a * 13, 26, 8, 14);
    romPoiG.fillRect(14 + a * 13, 46, 8, 16);
  }
  // SPQR Gold Eagle standard
  romPoiG.fillStyle(0xfacc15, 1);
  romPoiG.fillRect(4, 10, 3, 58);
  romPoiG.fillCircle(5.5, 8, 4.5);
  romPoiG.generateTexture('poi_roman_colosseum', 76, 72);
  romPoiG.destroy();

  // 10. Chrono Titan Nexus Citadel (76x76)
  const chrPoiG = scene.make.graphics({ x: 0, y: 0, add: false });
  chrPoiG.fillStyle(0x0f172a, 1);
  chrPoiG.fillRoundedRect(10, 20, 56, 52, 6);
  // Epoch portal swirling rings
  chrPoiG.lineStyle(3, 0xfacc15, 1);
  chrPoiG.strokeCircle(38, 42, 22);
  chrPoiG.lineStyle(2, 0xc084fc, 1);
  chrPoiG.strokeCircle(38, 42, 15);
  chrPoiG.lineStyle(1.5, 0x38bdf8, 1);
  chrPoiG.strokeCircle(38, 42, 8);
  chrPoiG.generateTexture('poi_chrono_nexus', 76, 76);
  chrPoiG.destroy();
}
