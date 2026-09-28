/**
 * PlayerBullet Entity - High-velocity player projectiles
 * Fired using the [F] key to fight and defeat enemies across all sectors.
 */
export class PlayerBullet extends Phaser.Physics.Arcade.Sprite {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {number} dir -1 for left, 1 for right
   * @param {string} [weaponType='REVOLVER']
   */
  constructor(scene, x, y, dir = 1, weaponType = 'REVOLVER') {
    const textureKey = PlayerBullet.getTextureForWeapon(weaponType);
    super(scene, x, y, textureKey);

    this.scene = scene;
    this.dir = dir >= 0 ? 1 : -1;
    this.weaponType = weaponType;
    this.isPlayerBullet = true;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Weapon projectile properties
    const spec = PlayerBullet.getWeaponSpec(weaponType);
    this.speed = spec.speed;
    this.damage = spec.damage;
    this.aoeRadius = spec.aoeRadius || 0;

    this.setSize(spec.width, spec.height);
    this.setDepth(18);

    // Initialize horizontal physics without downward gravity arcing
    this.initPhysics(this.dir);

    // Projectile trail glow
    this.createTrailEffect(spec.glowColor);

    // Lifespan timer
    this.lifespanTimer = scene.time.delayedCall(spec.lifespanMs, () => {
      this.explode(false);
    });
  }

  static getTextureForWeapon(weaponType) {
    switch (weaponType) {
      case 'PLASMA_BLASTER':
        return 'laser_beam_cyan';
      case 'PHOTON_RIFLE':
        return 'laser_beam_violet';
      case 'DYNAMITE_LAUNCHER':
      case 'CLUSTER_BOMB':
        return 'laser_beam_crimson';
      case 'SHOTGUN':
        return 'laser_beam_amber';
      case 'AEGIS_BLASTER':
        return 'laser_beam_cyan';
      case 'CHRONO_WARP':
        return 'laser_beam_violet';
      case 'HYPER_LASER':
        return 'laser_beam_emerald';
      case 'REVOLVER':
      default:
        return 'laser_beam_gold';
    }
  }

  static getWeaponSpec(weaponType) {
    switch (weaponType) {
      case 'PLASMA_BLASTER':
        return {
          speed: 750,
          damage: 12,
          width: 38,
          height: 6,
          lifespanMs: 1400,
          glowColor: 0x00f0ff,
          hasArcGravity: false,
          cooldownMs: 180
        };
      case 'PHOTON_RIFLE':
        return {
          speed: 860,
          damage: 28,
          width: 42,
          height: 6,
          lifespanMs: 1300,
          glowColor: 0xc084fc,
          hasArcGravity: false,
          cooldownMs: 240
        };
      case 'DYNAMITE_LAUNCHER':
        return {
          speed: 680,
          damage: 40,
          aoeRadius: 65,
          width: 36,
          height: 6,
          lifespanMs: 1500,
          glowColor: 0xef4444,
          hasArcGravity: false,
          cooldownMs: 380
        };
      case 'SHOTGUN':
        return {
          speed: 720,
          damage: 10,
          width: 28,
          height: 5,
          lifespanMs: 1100,
          glowColor: 0xf59e0b,
          hasArcGravity: false,
          cooldownMs: 280
        };
      case 'AEGIS_BLASTER':
        return {
          speed: 780,
          damage: 35,
          width: 38,
          height: 6,
          lifespanMs: 1400,
          glowColor: 0x38bdf8,
          hasArcGravity: false,
          cooldownMs: 260
        };
      case 'CHRONO_WARP':
        return {
          speed: 820,
          damage: 32,
          width: 40,
          height: 6,
          lifespanMs: 1300,
          glowColor: 0xa855f7,
          hasArcGravity: false,
          cooldownMs: 220
        };
      case 'HYPER_LASER':
        return {
          speed: 940,
          damage: 50,
          width: 44,
          height: 7,
          lifespanMs: 1200,
          glowColor: 0x10b981,
          hasArcGravity: false,
          cooldownMs: 280
        };
      case 'CLUSTER_BOMB':
        return {
          speed: 700,
          damage: 60,
          aoeRadius: 75,
          width: 36,
          height: 6,
          lifespanMs: 1500,
          glowColor: 0xec4899,
          hasArcGravity: false,
          cooldownMs: 440
        };
      case 'REVOLVER':
      default:
        return {
          speed: 750,
          damage: 15,
          width: 34,
          height: 6,
          lifespanMs: 1500,
          glowColor: 0xfacc15,
          hasArcGravity: false,
          cooldownMs: 220
        };
    }
  }

  /**
   * Initializes / re-applies strictly horizontal projectile physics
   * Overcomes Phaser Arcade Group defaults stomping allowGravity/velocity
   * @param {number} [dir]
   */
  initPhysics(dir) {
    if (dir !== undefined) {
      this.dir = dir >= 0 ? 1 : -1;
    }
    this.setFlipX(this.dir < 0);
    if (this.body) {
      this.body.setAllowGravity(false);
      this.body.setGravityY(0);
      this.setVelocity(this.dir * this.speed, 0);
    }
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    // Enforce strictly horizontal trajectory across physics steps
    if (this.body) {
      this.body.velocity.y = 0;
      if (Math.abs(this.body.velocity.x) < 10 && this.speed) {
        this.body.velocity.x = this.dir * this.speed;
      }
    }

    // Boundary culling: eliminate out-of-bounds projectiles immediately
    const worldW = (this.scene && this.scene.levelData && this.scene.levelData.width) ? this.scene.levelData.width : 5000;
    if (this.x < -60 || this.x > worldW + 60 || this.y < -100 || this.y > 1000) {
      this.explode(false);
      return;
    }

    // High-speed horizontal laser tracer light wake & supersonic bullet smoke (throttled & viewport-culled)
    const now = time || (this.scene && this.scene.time ? this.scene.time.now : 0);
    const shouldSpawnTracer = (!this.lastTracerTime || (now - this.lastTracerTime >= 65));
    if (this.active && this.scene && shouldSpawnTracer) {
      const cam = this.scene.cameras && this.scene.cameras.main;
      const isVisibleOnCam = !cam || (this.x >= cam.worldView.x - 30 && this.x <= cam.worldView.right + 30 && this.y >= cam.worldView.y - 30 && this.y <= cam.worldView.bottom + 30);
      if (isVisibleOnCam) {
        this.lastTracerTime = now;
        const spec = PlayerBullet.getWeaponSpec(this.weaponType);
        const streak = this.scene.add.rectangle(
          this.x - (this.dir * 14),
          this.y,
          18,
          2,
          spec.glowColor || 0x00f0ff,
          0.85
        );
        streak.setDepth(17);
        this.scene.tweens.add({
          targets: streak,
          alpha: 0,
          scaleX: 0.2,
          duration: 80,
          onComplete: () => streak.destroy()
        });

        // Gunpowder smoke micro-whisps behind supersonic bullet
        const smoke = this.scene.add.circle(
          this.x - (this.dir * 8),
          this.y + (Math.random() * 3 - 1.5),
          2,
          0xe2e8f0,
          0.5
        );
        smoke.setDepth(16);
        this.scene.tweens.add({
          targets: smoke,
          scale: 1.8,
          alpha: 0,
          duration: 160,
          onComplete: () => smoke.destroy()
        });
      }
    }
  }

  createTrailEffect(color) {
    // Subtle high-energy pulsing glow on the horizontal laser beam
    this.trailTween = this.scene.tweens.add({
      targets: this,
      scaleY: 1.35,
      alpha: 0.88,
      duration: 75,
      yoyo: true,
      repeat: -1
    });
  }

  /**
   * Explodes the projectile on impact or expiration
   * @param {boolean} hit Whether an enemy or solid obstacle was hit
   */
  explode(hit = false) {
    if (!this.active) return;
    if (this.lifespanTimer) {
      this.lifespanTimer.remove(false);
      this.lifespanTimer = null;
    }
    if (this.trailTween) {
      this.trailTween.stop();
      this.trailTween = null;
    }

    const cam = this.scene && this.scene.cameras && this.scene.cameras.main;
    const isVisibleOnCam = !cam || (this.x >= cam.worldView.x - 30 && this.x <= cam.worldView.right + 30);
    if (!hit && !isVisibleOnCam) {
      this.destroy();
      return;
    }

    const spec = PlayerBullet.getWeaponSpec(this.weaponType);

    // Area of effect explosion for Dynamite Launcher
    if (this.aoeRadius > 0 && this.scene && this.scene.enemies) {
      this.triggerAOEExplosion();
    }

    // Visual impact burst - crisp laser refraction and plasma rings
    const burstColor = spec.glowColor;
    const burst = this.scene.add.circle(this.x, this.y, hit ? 10 : 5, burstColor, 0.95);
    burst.setDepth(20);

    this.scene.tweens.add({
      targets: burst,
      scale: hit ? 2.6 : 1.6,
      alpha: 0,
      duration: 160,
      ease: 'Quad.easeOut',
      onComplete: () => burst.destroy()
    });

    // High-energy horizontal laser impact sparks and bullet shrapnel
    const sparkCount = hit ? 9 : 4;
    for (let i = 0; i < sparkCount; i++) {
      const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() * 0.4 - 0.2);
      const sparkColor = (i % 3 === 0) ? 0xffffff : ((i % 3 === 1) ? 0xfacc15 : burstColor);
      const spark = this.scene.add.circle(this.x, this.y, 2.5, sparkColor, 0.95);
      spark.setDepth(20);
      const dist = hit ? 20 + Math.random() * 12 : 10;
      this.scene.tweens.add({
        targets: spark,
        x: spark.x + Math.cos(angle) * dist,
        y: spark.y + Math.sin(angle) * dist,
        alpha: 0,
        duration: 150,
        onComplete: () => spark.destroy()
      });
    }

    // Impact gunpowder smoke puff on target strike
    if (hit && this.scene) {
      const impSmoke = this.scene.add.sprite(this.x, this.y, 'gun_smoke_puff');
      impSmoke.setDepth(21);
      impSmoke.setScale(0.8);
      impSmoke.setAlpha(0.8);
      this.scene.tweens.add({
        targets: impSmoke,
        scale: 1.8,
        alpha: 0,
        duration: 220,
        onComplete: () => impSmoke.destroy()
      });
    }

    this.destroy();
  }

  triggerAOEExplosion() {
    // Blast ring
    const ring = this.scene.add.circle(this.x, this.y, this.aoeRadius, 0xef4444, 0.35);
    ring.setStrokeStyle(2, 0xfacc15, 0.9);
    ring.setDepth(19);
    this.scene.tweens.add({
      targets: ring,
      scale: 1.3,
      alpha: 0,
      duration: 250,
      onComplete: () => ring.destroy()
    });

    // Check all active enemies within radius
    const enemies = this.scene.enemies.getChildren ? this.scene.enemies.getChildren() : [];
    enemies.forEach(enemy => {
      if (!enemy || !enemy.active || (enemy.isActive && !enemy.isActive())) return;
      const d = Phaser.Math.Distance.Between(this.x, this.y, enemy.x, enemy.y);
      if (d <= this.aoeRadius) {
        if (typeof enemy.takeDamage === 'function') {
          enemy.takeDamage(this.damage);
        } else if (typeof enemy.defeat === 'function') {
          enemy.defeat();
        }
      }
    });

    // Also check Boss entity if active in arena
    if (this.scene.boss && this.scene.boss.active) {
      const bDist = Phaser.Math.Distance.Between(this.x, this.y, this.scene.boss.x, this.scene.boss.y);
      if (bDist <= this.aoeRadius) {
        const aoeDmg = Phaser.Math.Clamp(Math.round(50 + (this.damage * 2.2)), 50, 200);
        const actualDmg = this.scene.boss.takeDamage(aoeDmg);
        if (typeof this.scene.spawnDamagePopup === 'function') {
          this.scene.spawnDamagePopup(this.scene.boss.x, this.scene.boss.y - 20, actualDmg || aoeDmg, true);
        }
      }
    }
  }
}
