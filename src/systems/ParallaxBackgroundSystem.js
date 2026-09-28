/**
 * ParallaxBackgroundSystem.js - Reusable 5-Layer Sci-Fi Parallax Background Engine
 * Manages multi-depth background planes, thematic color transitions, and camera tracking.
 */

export class ParallaxBackgroundSystem {
  /**
   * @param {Phaser.Scene} scene
   * @param {object} [themeConfig]
   */
  constructor(scene, themeConfig = {}) {
    this.scene = scene;
    this.theme = themeConfig;
    this.layers = [];
    this.landmarks = [];
    this.emberParticles = [];
    this.worldWidth = scene.levelData ? scene.levelData.width : 2400;
    this.worldHeight = scene.levelData ? scene.levelData.height : 450;
    this._lastTopColor = null;
    this._lastBotColor = null;
  }

  /**
   * Initializes all 5 parallax depth layers, sector landmark vistas, and atmospheric particles
   */
  initialize() {
    this.destroy();

    const w = this.scene.cameras.main ? this.scene.cameras.main.width : 800;
    const h = this.scene.cameras.main ? this.scene.cameras.main.height : 450;
    const themeKey = this.theme.key || 'frontier';

    // Base Sky Fill (Depth -100)
    const skyColor = this.theme.skyColor || 0x070913;
    this.isZenithRuins = (themeKey === 'ruins');

    if (this.isZenithRuins) {
      // DYNAMIC 1-MINUTE DAY / SUNSET / NIGHT SKY SYSTEM FOR ZENITH RUINS
      this.zenithSkyCanvas = this.scene.add.graphics()
        .setScrollFactor(0)
        .setDepth(-100);

      // Starfield (Depth -95, active during night phase)
      this.zenithStarfield = this.scene.add.tileSprite(0, 0, w, h, 'zenith_sky_starfield')
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(-95)
        .setAlpha(0);

      // Sun (Depth -92, radiant golden solar orb)
      this.zenithSun = this.scene.add.image(120, 80, 'zenith_sun')
        .setOrigin(0.5, 0.5)
        .setScrollFactor(0)
        .setDepth(-92);

      // Moon (Depth -91, celestial silver crescent)
      this.zenithMoon = this.scene.add.image(680, 120, 'zenith_moon')
        .setOrigin(0.5, 0.5)
        .setScrollFactor(0)
        .setDepth(-91)
        .setAlpha(0);

      // Drifting Procedural Clouds (Depth -85)
      this.zenithClouds = [
        { sprite: this.scene.add.image(100, 65, 'zenith_cloud_large').setScrollFactor(0.08, 0.03).setDepth(-85).setAlpha(0.94), speed: 18, baseY: 65 },
        { sprite: this.scene.add.image(320, 110, 'zenith_cloud_small').setScrollFactor(0.06, 0.02).setDepth(-86).setAlpha(0.86), speed: 12, baseY: 110 },
        { sprite: this.scene.add.image(560, 48, 'zenith_cloud_large').setScrollFactor(0.10, 0.04).setDepth(-84).setAlpha(0.96), speed: 22, baseY: 48 },
        { sprite: this.scene.add.image(780, 95, 'zenith_cloud_small').setScrollFactor(0.07, 0.03).setDepth(-86).setAlpha(0.88), speed: 15, baseY: 95 },
        { sprite: this.scene.add.image(1020, 75, 'zenith_cloud_large').setScrollFactor(0.09, 0.03).setDepth(-85).setAlpha(0.92), speed: 19, baseY: 75 },
        { sprite: this.scene.add.image(-120, 120, 'zenith_cloud_small').setScrollFactor(0.05, 0.02).setDepth(-87).setAlpha(0.82), speed: 11, baseY: 120 }
      ];
    } else {
      this.skyBg = this.scene.add.rectangle(0, 0, this.worldWidth + 800, this.worldHeight + 200, skyColor)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(-100);
    }

    // Layer 1: Distant Stars (8% scroll speed)
    const starsKey = this.scene.textures.exists(`bg_stars_${themeKey}`) ? `bg_stars_${themeKey}` : 'bg_layer_stars';
    this.layer1 = this.scene.add.tileSprite(0, 0, this.worldWidth, h, starsKey)
      .setOrigin(0, 0)
      .setScrollFactor(0.08, 0.05)
      .setDepth(-90);
    if (this.isZenithRuins) this.layer1.setVisible(false);

    // Layer 2: Nebula / Cosmic Clouds (18% scroll speed)
    const nebulaKey = this.scene.textures.exists(`bg_nebula_${themeKey}`) ? `bg_nebula_${themeKey}` : 'bg_layer_nebula';
    this.layer2 = this.scene.add.tileSprite(0, 0, this.worldWidth, h, nebulaKey)
      .setOrigin(0, 0)
      .setScrollFactor(0.18, 0.12)
      .setAlpha(0.85)
      .setDepth(-80);
    if (this.isZenithRuins) this.layer2.setVisible(false);

    // Layer 3: Celestial Bodies / Moons / Planets (32% scroll speed)
    const celestialKey = this.scene.textures.exists(`bg_celestial_${themeKey}`) ? `bg_celestial_${themeKey}` : 'bg_layer_celestial';
    this.layer3 = this.scene.add.tileSprite(0, 0, this.worldWidth, h, celestialKey)
      .setOrigin(0, 0)
      .setScrollFactor(0.32, 0.20)
      .setDepth(-70);
    if (this.isZenithRuins) this.layer3.setVisible(false);

    // Layer 3b: Majestic Sector Background Landmark Figures (24% scroll speed, Depth -68)
    const landmarkKey = `bg_landmark_${themeKey}`;
    if (this.scene.textures.exists(landmarkKey)) {
      const numLandmarks = Math.max(2, Math.ceil(this.worldWidth / 850));
      for (let i = 0; i < numLandmarks; i++) {
        const lx = 320 + (i * 850);
        let ly = 195;
        if (themeKey === 'volcano') ly = 210; // Grounded on volcanic horizon
        if (themeKey === 'desert') ly = 205;  // Grounded on desert mesa horizon

        const lm = this.scene.add.image(lx, ly, landmarkKey)
          .setOrigin(0.5, 0.5)
          .setScrollFactor(0.24, 0.15)
          .setDepth(-68)
          .setAlpha(0.92);

        this.landmarks.push(lm);
      }
    }

    // Layer 4: Distant Horizon / Futuristic Spires (48% scroll speed)
    const structuresKey = this.scene.textures.exists(`bg_structures_${themeKey}`) ? `bg_structures_${themeKey}` : 'bg_layer_structures';
    this.layer4 = this.scene.add.tileSprite(0, 0, this.worldWidth, h, structuresKey)
      .setOrigin(0, 0)
      .setScrollFactor(0.48, 0.35)
      .setDepth(-60);

    // Layer 4b: Volcanic Rising Embers (Sector 4 - Pure Visual Background Effect, Zero Gameplay Impact)
    if (themeKey === 'volcano' && this.scene.textures.exists('particle_ember')) {
      const emberCount = 32;
      for (let e = 0; e < emberCount; e++) {
        const px = Math.random() * (this.worldWidth + 400);
        const py = Math.random() * h;
        const p = this.scene.add.image(px, py, 'particle_ember')
          .setOrigin(0.5, 0.5)
          .setScrollFactor(0.35, 0.22)
          .setDepth(-65)
          .setAlpha(0.4 + Math.random() * 0.55);

        p.speedY = 25 + Math.random() * 45;
        p.waveSpeed = 1.5 + Math.random() * 2.0;
        p.waveAmp = 12 + Math.random() * 18;
        p.baseX = px;
        p.seed = Math.random() * 100;

        this.emberParticles.push(p);
      }
    }

    // Layer 5: Atmospheric Dust & Floating Cyber Grid (85% scroll speed)
    const dustKey = this.scene.textures.exists(`bg_dust_${themeKey}`) ? `bg_dust_${themeKey}` : 'bg_layer_dust';
    this.layer5 = this.scene.add.tileSprite(0, 0, this.worldWidth, h, dustKey)
      .setOrigin(0, 0)
      .setScrollFactor(0.85, 0.70)
      .setAlpha(0.65)
      .setDepth(-50);

    this.layers = [this.layer1, this.layer2, this.layer3, this.layer4, this.layer5];
  }

  /**
   * Advances subtle idle drift animations for gas, space dust, and volcanic embers
   * @param {number} time
   * @param {number} delta
   */
  update(time, delta) {
    const dt = delta / 1000;
    if (this.layer1) this.layer1.tilePositionX += 0.5 * dt;
    if (this.layer2) this.layer2.tilePositionX += 1.8 * dt;
    if (this.layer5) this.layer5.tilePositionX += 4.0 * dt;

    // Zenith Ruins 1-Minute Day / Sunset / Night Dynamic Sky Cycle
    if (this.isZenithRuins && this.zenithSkyCanvas) {
      const w = this.scene.cameras.main ? this.scene.cameras.main.width : 800;
      const h = this.scene.cameras.main ? this.scene.cameras.main.height : 450;
      this.updateZenithSkyCycle(time, delta, w, h);
    }

    // Landmark subtle breathing luminescence
    if (this.landmarks.length > 0) {
      const pulseAlpha = 0.88 + (Math.sin(time / 1200) * 0.08);
      for (let i = 0; i < this.landmarks.length; i++) {
        this.landmarks[i].setAlpha(pulseAlpha);
      }
    }

    // Sector 4: Animated Rising Volcanic Embers (zero collision/gameplay effect)
    if (this.emberParticles.length > 0) {
      const h = this.scene.cameras.main ? this.scene.cameras.main.height : 450;
      for (let i = 0; i < this.emberParticles.length; i++) {
        const ep = this.emberParticles[i];
        ep.y -= ep.speedY * dt;
        ep.x = ep.baseX + (Math.sin((time / 1000 * ep.waveSpeed) + ep.seed) * ep.waveAmp);

        // Respawn ember at bottom once it floats off the top
        if (ep.y < -15) {
          ep.y = h + 15;
          ep.baseX = Math.random() * (this.worldWidth + 400);
          ep.x = ep.baseX;
        }
      }
    }
  }

  /**
   * Advances the 60-Second (1 Minute) Day -> Sunset -> Night -> Dawn sky progression
   * @param {number} time
   * @param {number} delta
   * @param {number} w Screen width
   * @param {number} h Screen height
   */
  updateZenithSkyCycle(time, delta, w, h) {
    const dt = delta / 1000;
    const cycleDuration = 60000; // 60 seconds (1 minute loop)
    const t = (time % cycleDuration) / cycleDuration; // 0.000 to 1.000

    let topColor, botColor;
    let sunX, sunY, sunAlpha;
    let moonX, moonY, moonAlpha;
    let starAlpha;
    let cloudTint, cloudAlpha;

    if (t < 0.35) {
      // 1. DAYLIGHT PHASE (0s - 21s): Azure Blue Sky with Radiant Sun
      const dayProg = t / 0.35;
      topColor = 0x0284c7; // Deep Azure Blue
      botColor = 0x7dd3fc; // Light Sky Blue

      sunAlpha = 1.0;
      sunX = w * (0.08 + dayProg * 0.52);
      sunY = 75 - Math.sin(dayProg * Math.PI) * 28;

      moonAlpha = 0.0;
      starAlpha = 0.0;
      cloudTint = 0xffffff;
      cloudAlpha = 0.95;
    } else if (t < 0.65) {
      // 2. SUNSET & TWILIGHT PHASE (21s - 39s): Amber -> Fiery Orange -> Crimson -> Twilight Violet
      const setProg = (t - 0.35) / 0.30; // 0.0 to 1.0

      if (setProg < 0.45) {
        // Golden Hour (21s - 27s)
        const p1 = setProg / 0.45;
        topColor = this.interpolateColor(0x0284c7, 0xf59e0b, p1);
        botColor = this.interpolateColor(0x7dd3fc, 0xfb923c, p1);
        sunAlpha = 1.0;
        sunX = w * (0.60 + p1 * 0.20);
        sunY = 75 + p1 * 70;
        moonAlpha = 0.0;
        starAlpha = 0.0;
        cloudTint = this.interpolateColor(0xffffff, 0xfed7aa, p1);
        cloudAlpha = 0.92;
      } else {
        // Deep Sunset & Twilight Dusk (27s - 39s)
        const p2 = (setProg - 0.45) / 0.55;
        topColor = this.interpolateColor(0xf59e0b, 0x311042, p2);
        botColor = this.interpolateColor(0xfb923c, 0xb91c1c, p2);
        sunAlpha = Math.max(0, 1.0 - p2 * 1.5);
        sunX = w * (0.80 + p2 * 0.15);
        sunY = 145 + p2 * 140;

        // Moon begins rising
        moonAlpha = Math.min(0.85, p2 * 1.2);
        moonX = w * (0.88 - p2 * 0.15);
        moonY = 220 - p2 * 100;

        starAlpha = Math.min(0.65, p2 * 0.9);
        cloudTint = this.interpolateColor(0xfed7aa, 0xf472b6, p2);
        cloudAlpha = 0.85;
      }
    } else if (t < 0.90) {
      // 3. MIDNIGHT & STARLIGHT PHASE (39s - 54s): Obsidian Navy with Silver Moon & Twinkling Stars
      const nightProg = (t - 0.65) / 0.25; // 0.0 to 1.0
      topColor = 0x020617; // Cosmic Midnight Void
      botColor = 0x0f172a; // Deep Slate Indigo

      sunAlpha = 0.0;
      sunX = -100;
      sunY = 400;

      moonAlpha = 1.0;
      moonX = w * (0.73 - nightProg * 0.50);
      moonY = 120 - Math.sin(nightProg * Math.PI) * 45;

      // Twinkling stars
      const twinkle = Math.sin(time / 450) * 0.18;
      starAlpha = Math.min(1, Math.max(0.4, 0.78 + twinkle));

      cloudTint = 0x475569; // Dark Silvery Night Wisps
      cloudAlpha = 0.50;
    } else {
      // 4. DAWN & SUNRISE PHASE (54s - 60s): Rose Twilight -> Amber Morning -> Crisp Blue
      const dawnProg = (t - 0.90) / 0.10; // 0.0 to 1.0
      topColor = this.interpolateColor(0x020617, 0x0284c7, dawnProg);
      const midDawn = this.interpolateColor(0x0f172a, 0xf43f5e, Math.min(1, dawnProg * 1.8));
      botColor = this.interpolateColor(midDawn, 0x7dd3fc, dawnProg);

      moonAlpha = Math.max(0, 1.0 - dawnProg * 2.0);
      moonX = w * 0.23 - dawnProg * 50;
      moonY = 120 + dawnProg * 60;

      starAlpha = Math.max(0, 0.78 - dawnProg * 2.2);

      sunAlpha = Math.min(1, dawnProg * 2.0);
      sunX = w * (0.02 + dawnProg * 0.06);
      sunY = 240 - dawnProg * 165;

      cloudTint = this.interpolateColor(0x475569, 0xffffff, dawnProg);
      cloudAlpha = 0.50 + (dawnProg * 0.45);
    }

    // Render Dynamic Sky Gradient (dirty-flagged to avoid expensive canvas re-rasterization)
    if (this._lastTopColor !== topColor || this._lastBotColor !== botColor) {
      this._lastTopColor = topColor;
      this._lastBotColor = botColor;
      this.zenithSkyCanvas.clear();
      this.zenithSkyCanvas.fillGradientStyle(topColor, topColor, botColor, botColor, 1);
      this.zenithSkyCanvas.fillRect(0, 0, w, h);
    }

    // Update Celestial Sun
    if (this.zenithSun) {
      this.zenithSun.setPosition(sunX, sunY);
      this.zenithSun.setAlpha(sunAlpha);
      if (sunAlpha > 0) {
        this.zenithSun.angle = (time / 80) % 360;
      }
    }

    // Update Celestial Moon
    if (this.zenithMoon) {
      this.zenithMoon.setPosition(moonX, moonY);
      this.zenithMoon.setAlpha(moonAlpha);
    }

    // Update Twinkling Starfield
    if (this.zenithStarfield) {
      this.zenithStarfield.setAlpha(starAlpha);
      this.zenithStarfield.tilePositionX += 0.3 * dt;
    }

    // Update Drifting Procedural Clouds
    if (this.zenithClouds) {
      for (let i = 0; i < this.zenithClouds.length; i++) {
        const c = this.zenithClouds[i];
        if (!c.sprite || !c.sprite.active) continue;
        c.sprite.x += c.speed * dt;
        if (c.sprite.x > this.worldWidth + 250) {
          c.sprite.x = -150;
        }
        c.sprite.setTint(cloudTint);
        c.sprite.setAlpha(cloudAlpha);
      }
    }
  }

  /**
   * Helper to interpolate two 24-bit hex colors smoothly
   */
  interpolateColor(c1, c2, factor) {
    const f = Math.max(0, Math.min(1, factor));
    const r1 = (c1 >> 16) & 0xff;
    const g1 = (c1 >> 8) & 0xff;
    const b1 = c1 & 0xff;
    const r2 = (c2 >> 16) & 0xff;
    const g2 = (c2 >> 8) & 0xff;
    const b2 = c2 & 0xff;
    const r = Math.round(r1 + (r2 - r1) * f);
    const g = Math.round(g1 + (g2 - g1) * f);
    const b = Math.round(b1 + (b2 - b1) * f);
    return (r << 16) | (g << 8) | b;
  }

  /**
   * Cleans up all parallax objects and background particle systems
   */
  destroy() {
    if (this.skyBg) {
      this.skyBg.destroy();
      this.skyBg = null;
    }
    if (this.zenithSkyCanvas) {
      this.zenithSkyCanvas.destroy();
      this.zenithSkyCanvas = null;
    }
    if (this.zenithSun) {
      this.zenithSun.destroy();
      this.zenithSun = null;
    }
    if (this.zenithMoon) {
      this.zenithMoon.destroy();
      this.zenithMoon = null;
    }
    if (this.zenithStarfield) {
      this.zenithStarfield.destroy();
      this.zenithStarfield = null;
    }
    if (this.zenithClouds) {
      this.zenithClouds.forEach(c => {
        if (c.sprite) c.sprite.destroy();
      });
      this.zenithClouds = [];
    }

    this.layers.forEach(layer => {
      if (layer) layer.destroy();
    });
    this.layers = [];

    if (this.landmarks) {
      this.landmarks.forEach(lm => {
        if (lm) lm.destroy();
      });
      this.landmarks = [];
    }

    if (this.emberParticles) {
      this.emberParticles.forEach(ep => {
        if (ep) ep.destroy();
      });
      this.emberParticles = [];
    }
  }
}
