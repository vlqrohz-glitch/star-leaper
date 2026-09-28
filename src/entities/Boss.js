import { UI_CONFIG } from '../config/uiConfig.js';
import { AUDIO_KEYS } from '../config/audioConfig.js';
import { Bullet } from './Bullet.js';

export const BOSS_CONFIGS = Object.freeze({
  1: {
    id: 'DREADNOUGHT_ALPHA',
    name: 'ALPHA DREADNOUGHT',
    title: 'SECTOR COMMAND MECH',
    texture: 'boss_dreadnought',
    health: 3000,
    speed: 52,
    attackCooldown: 2200,
    projectileSpeed: 220,
    score: 15000,
    width: 48,
    height: 44,
    colorHex: '#00f0ff',
    colorNum: 0x00f0ff
  },
  2: {
    id: 'ORBITAL_BEHEMOTH',
    name: 'ORBITAL BEHEMOTH',
    title: 'STATION DEFENSE AI CORE',
    texture: 'boss_orbital_behemoth',
    health: 3000,
    speed: 55,
    attackCooldown: 2000,
    projectileSpeed: 230,
    score: 15000,
    width: 48,
    height: 44,
    colorHex: '#38bdf8',
    colorNum: 0x38bdf8
  },
  3: {
    id: 'VOID_LEVIATHAN',
    name: 'VOID LEVIATHAN',
    title: 'COSMIC RIFT APEX',
    texture: 'boss_void_leviathan',
    health: 3000,
    speed: 52,
    attackCooldown: 1900,
    projectileSpeed: 240,
    score: 15000,
    width: 50,
    height: 44,
    colorHex: '#c084fc',
    colorNum: 0xc084fc
  },
  4: {
    id: 'MAGMA_COLOSSUS',
    name: 'MAGMA COLOSSUS',
    title: 'VOLCANIC CORE TITAN',
    texture: 'boss_magma_colossus',
    health: 3000,
    speed: 48,
    attackCooldown: 2100,
    projectileSpeed: 210,
    score: 15000,
    width: 52,
    height: 46,
    colorHex: '#f97316',
    colorNum: 0xf97316
  },
  5: {
    id: 'ZENITH_SOVEREIGN',
    name: 'ZENITH SOVEREIGN',
    title: 'ANCIENT WARP EMPEROR',
    texture: 'boss_zenith_overlord',
    health: 3000,
    speed: 60,
    attackCooldown: 1800,
    projectileSpeed: 250,
    score: 20000,
    width: 50,
    height: 46,
    colorHex: '#facc15',
    colorNum: 0xfacc15
  },
  6: {
    id: 'OUTLAW_KING',
    name: 'EL BANDIDO SUPREMO (FINAL BOSS)',
    title: 'CYBER TITAN OVERLORD',
    texture: 'boss_outlaw_king',
    health: 3000,
    speed: 65,
    attackCooldown: 1600,
    projectileSpeed: 260,
    score: 25000,
    width: 52,
    height: 48,
    colorHex: '#eab308',
    colorNum: 0xeab308
  }
});

/**
 * Boss Entity - Sector Final Boss with distinct visual styles, multi-phase AI,
 * ranged projectile volleys, overhead & arena health bars, and dramatic victory events.
 */
export class Boss extends Phaser.Physics.Arcade.Sprite {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {number} [sectorIndex=1]
   */
  constructor(scene, x, y, sectorIndex = 1) {
    const config = BOSS_CONFIGS[sectorIndex] || BOSS_CONFIGS[1];
    const textureKey = scene.textures.exists(config.texture) ? config.texture : 'drifter_drone';

    super(scene, x, y, textureKey);

    this.scene = scene;
    this.initialX = x;
    this.initialY = y;
    this.sectorIndex = sectorIndex;
    this.config = config;
    this.isBoss = true;

    // Movement & AI
    this.direction = -1;
    this.patrolSpeed = config.speed;
    this.currentPhase = 1;
    this.isEnraged = false;
    this.isAttacking = false;
    this.isCharging = false;
    this.chargeTimer = 0;
    this.isStaggered = false;
    this.staggerTimer = 0;
    this.isShieldActive = false;
    this.shieldDisabledTimer = 0;
    this.lastAttackTime = 0;
    this.lastChargeTime = 0;
    this.state = 'ACTIVE';

    // Scene integration
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Bounding Box
    this.setSize(config.width, config.height);
    this.setOffset(2, 2);
    this.setCollideWorldBounds(true);
    this.setBounce(0.1);
    this.body.setGravityY(600);

    // Forcefield Shield Graphics (pre-rendered at origin, repositioned via setPosition)
    this.shieldGraphic = scene.add.graphics();
    this.shieldGraphic.setDepth(15);
    this.shieldGraphic.lineStyle(2, 0x00f0ff, 0.8);
    this.shieldGraphic.strokeCircle(0, 0, this.config.width * 0.75);
    this.shieldGraphic.fillStyle(0x00f0ff, 0.12);
    this.shieldGraphic.fillCircle(0, 0, this.config.width * 0.75);
    this.shieldGraphic.setVisible(false);

    // Health Configuration
    this.maxHealth = config.health;
    this.currentHealth = this.maxHealth;

    // Overhead Health Bar (36px wide - explicitly shorter than player's 48px bar)
    this.healthBar = scene.add.graphics();
    this.healthBar.setDepth(16);

    // Boss Name Tag Floating Overhead
    this.nameTag = scene.add.text(x, y - (config.height / 2 + 18), `★ ${config.name} ★`, {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '7.5px',
      color: config.colorHex,
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(17);

    this.renderHealthBar();
    this.emitBossState();
  }

  update(delta) {
    if (this.state !== 'ACTIVE' || !this.active) return;

    const dt = delta / 1000;
    const now = this.scene.time ? this.scene.time.now : 0;
    const player = this.scene.player;

    // Handle Shield disabled timer
    if (this.shieldDisabledTimer > 0) {
      this.shieldDisabledTimer -= dt;
      if (this.shieldDisabledTimer <= 0 && this.currentPhase >= 2) {
        this.isShieldActive = true;
      }
    }

    // Handle Stagger state
    if (this.isStaggered) {
      this.staggerTimer -= dt;
      this.setVelocityX(0);
      if (this.staggerTimer <= 0) {
        this.isStaggered = false;
        this.clearTint();
        if (this.isEnraged) this.setTint(0xff4444);
      }
      this.updateHealthBarPosition();
      this.renderShieldAura();
      return;
    }

    // Handle Charge attack state
    if (this.isCharging) {
      this.chargeTimer -= dt;
      this.setVelocityX(this.direction * (this.patrolSpeed * 2.8));
      if ((this.body.blocked.left && this.direction < 0) || (this.body.blocked.right && this.direction > 0) || this.chargeTimer <= 0) {
        this.isCharging = false;
        this.triggerStagger(2.0);
      }
      this.updateHealthBarPosition();
      this.renderShieldAura();
      return;
    }

    // Face player
    if (player && player.active && !this.isAttacking) {
      this.direction = (player.x < this.x) ? -1 : 1;
      this.setFlipX(this.direction > 0);
    }

    // Check Multi-Phase Transitions
    const hpRatio = this.currentHealth / this.maxHealth;
    if (this.currentPhase === 1 && hpRatio <= 0.66) {
      this.triggerPhase2();
    } else if (this.currentPhase <= 2 && hpRatio <= 0.33) {
      this.triggerEnrage();
    }

    // Normal movement
    if (!this.isAttacking) {
      const speed = this.isEnraged ? this.patrolSpeed * 1.35 : this.patrolSpeed;
      this.setVelocityX(this.direction * speed);

      // Periodical jump / stomp shockwave if grounded
      if (this.body.blocked.down && Math.random() < (this.isEnraged ? 0.015 : 0.008)) {
        this.setVelocityY(-260);
      }
    }

    // Phase 3 Charge Attack Initiation
    if (this.isEnraged && !this.isAttacking && (now - this.lastChargeTime > 5500) && player && player.active) {
      this.performChargeAttack();
      this.lastChargeTime = now;
      this.lastAttackTime = now;
    } else {
      // Periodic ranged attack
      const cooldown = this.isEnraged ? this.config.attackCooldown * 0.65 : (this.currentPhase === 2 ? this.config.attackCooldown * 0.85 : this.config.attackCooldown);
      if (now - this.lastAttackTime > cooldown && player && player.active) {
        this.performBossAttack();
        this.lastAttackTime = now;
      }
    }

    // Reposition overhead health bar & name tag
    this.updateHealthBarPosition();
    this.renderShieldAura();
  }

  updateHealthBarPosition() {
    if (!this.active) return;
    if (this.healthBar) {
      this.healthBar.setPosition(this.x, this.y);
    }
    if (this.nameTag) {
      this.nameTag.setPosition(this.x, this.y - (this.config.height / 2 + 18));
    }
  }

  renderShieldAura() {
    if (!this.shieldGraphic || !this.active || this.state === 'DEFEATED') {
      if (this.shieldGraphic) this.shieldGraphic.setVisible(false);
      return;
    }
    if (!this.isShieldActive) {
      this.shieldGraphic.setVisible(false);
      return;
    }

    this.shieldGraphic.setVisible(true);
    this.shieldGraphic.setPosition(this.x, this.y);
  }

  /**
   * Renders overhead boss health bar with colored gradient fill
   */
  renderHealthBar() {
    if (!this.healthBar) return;
    this.healthBar.clear();

    if (this.state === 'DEFEATED' || !this.visible) return;

    const barW = 36;
    const barH = 5;
    const offX = -barW / 2;
    const offY = -(this.config.height / 2 + 10);

    // Frame
    this.healthBar.fillStyle(0x000000, 0.85);
    this.healthBar.fillRect(offX - 1, offY - 1, barW + 2, barH + 2);
    this.healthBar.fillStyle(0x0f172a, 0.95);
    this.healthBar.fillRect(offX, offY, barW, barH);

    // Fill
    const ratio = Math.max(0, Math.min(1, this.currentHealth / this.maxHealth));
    const fillW = Math.round(barW * ratio);

    if (fillW > 0) {
      let fillColor = this.config.colorNum;
      if (ratio <= 0.25) {
        fillColor = 0xef4444;
      } else if (ratio <= 0.5) {
        fillColor = 0xf59e0b;
      }
      this.healthBar.fillStyle(fillColor, 1);
      this.healthBar.fillRect(offX, offY, fillW, barH);
    }
  }

  takeDamage(amount = 50, weaponType = null) {
    if (this.state === 'DEFEATED') return 0;

    let incoming = amount;

    // 1. Staggered state takes +50% amplified damage!
    if (this.isStaggered) {
      incoming *= 1.5;
    }

    // 2. Shield Interaction
    if (this.isShieldActive) {
      if (weaponType === 'PHOTON_RIFLE' || weaponType === 'HYPER_LASER') {
        // Shield-piercing rail beam shatters the forcefield!
        this.isShieldActive = false;
        this.shieldDisabledTimer = 3.5;
        this.spawnShieldShatterVfx();
        incoming *= 1.35;
      } else {
        // Forcefield absorbs 35% of ballistic damage
        incoming *= 0.65;
        this.spawnShieldDeflectVfx();
      }
    }

    // Enforce user requirement: damage received by the boss is strictly 50 - 200 health
    const damageDealt = Phaser.Math.Clamp(Math.round(incoming), 50, 200);
    this.currentHealth = Math.max(0, this.currentHealth - damageDealt);
    this.lastDamageTaken = damageDealt;

    // Visual damage reaction
    this.setTint(0xffffff);
    this.scene.time.delayedCall(80, () => {
      if (this.active) {
        if (this.isStaggered) {
          this.setTint(0xfde047);
        } else if (this.isEnraged) {
          this.setTint(0xff4444);
        } else {
          this.clearTint();
        }
      }
    });

    // Sound effect
    if (this.scene.audioSystem) {
      this.scene.audioSystem.playSFX(AUDIO_KEYS.PLAYER_DAMAGE);
    }

    this.renderHealthBar();
    this.emitBossState();

    if (this.currentHealth <= 0) {
      this.defeat();
    }

    return damageDealt;
  }

  triggerPhase2() {
    this.currentPhase = 2;
    this.isShieldActive = true;

    if (this.scene.cameras && this.scene.cameras.main) {
      this.scene.cameras.main.flash(200, 0, 240, 255);
    }

    const p2Text = this.scene.add.text(this.x, this.y - 34, '🛡️ PHASE 2: FORCEFIELD ENGAGED 🛡️', {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '8.5px',
      color: '#00f0ff',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(26);

    this.scene.tweens.add({
      targets: p2Text,
      y: p2Text.y - 22,
      alpha: 0,
      duration: 1600,
      ease: 'Power1',
      onComplete: () => p2Text.destroy()
    });
  }

  triggerEnrage() {
    this.currentPhase = 3;
    this.isEnraged = true;
    this.setTint(0xff4444);

    if (this.scene.cameras && this.scene.cameras.main) {
      this.scene.cameras.main.shake(180, 0.008);
    }

    // Floating ENRAGED banner
    const enrageText = this.scene.add.text(this.x, this.y - 32, '⚡ PHASE 3: OVERDRIVE ENRAGED! ⚡', {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '9px',
      color: '#ef4444',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(25);

    this.scene.tweens.add({
      targets: enrageText,
      y: enrageText.y - 20,
      alpha: 0,
      duration: 1200,
      ease: 'Power1',
      onComplete: () => enrageText.destroy()
    });
  }

  performChargeAttack() {
    this.isAttacking = true;
    this.setVelocityX(0);

    // Telegraph: Red targeting laser beam across the arena
    const aimLine = this.scene.add.graphics();
    aimLine.setDepth(16);
    aimLine.lineStyle(2, 0xef4444, 0.9);
    aimLine.lineBetween(this.x, this.y, this.x + (this.direction * 650), this.y);

    const warnTag = this.scene.add.text(this.x, this.y - 32, '⚠️ CHARGE! SUPER JUMP! ⚠️', {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '7.5px',
      color: '#ef4444',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(26);

    this.scene.time.delayedCall(700, () => {
      aimLine.destroy();
      warnTag.destroy();
      if (!this.active || this.state === 'DEFEATED') return;

      this.isAttacking = false;
      this.isCharging = true;
      this.chargeTimer = 1.6;
    });
  }

  triggerStagger(duration = 2.0) {
    this.isStaggered = true;
    this.staggerTimer = duration;
    this.setTint(0xfde047);

    const stag = this.scene.add.text(this.x, this.y - 28, '⚡ STAGGERED! VULNERABLE! ⚡', {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '8px',
      color: '#facc15',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(26);

    this.scene.tweens.add({
      targets: stag,
      y: stag.y - 20,
      alpha: 0,
      duration: 1000,
      onComplete: () => stag.destroy()
    });
  }

  spawnShieldShatterVfx() {
    const txt = this.scene.add.text(this.x, this.y - 24, '⚡ SHIELD SHATTERED! ⚡', {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '8px',
      color: '#c084fc',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(26);

    this.scene.tweens.add({
      targets: txt,
      y: txt.y - 20,
      alpha: 0,
      duration: 1200,
      onComplete: () => txt.destroy()
    });
  }

  spawnShieldDeflectVfx() {
    const txt = this.scene.add.text(this.x, this.y - 20, 'SHIELDED', {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '7px',
      color: '#00f0ff',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5).setDepth(26);

    this.scene.tweens.add({
      targets: txt,
      y: txt.y - 12,
      alpha: 0,
      duration: 500,
      onComplete: () => txt.destroy()
    });
  }

  performBossAttack() {
    this.isAttacking = true;
    this.setVelocityX(0);

    // Muzzle flash / telegraph ring
    const aura = this.scene.add.circle(this.x, this.y, 22, this.config.colorNum, 0.5);
    aura.setDepth(15);
    this.scene.tweens.add({
      targets: aura,
      scale: 1.5,
      alpha: 0,
      duration: 250,
      onComplete: () => aura.destroy()
    });

    this.scene.time.delayedCall(220, () => {
      if (!this.active || this.state === 'DEFEATED') return;

      const player = this.scene.player;
      const targetX = player ? player.x : this.x + this.direction * 100;
      const targetY = player ? player.y : this.y;

      // Phase 2 fires triple spread volley!
      if (this.currentPhase >= 2) {
        this.fireProjectileAt(targetX, targetY);
        this.fireProjectileAt(targetX, targetY - 28);
        this.fireProjectileAt(targetX, targetY + 24);
      } else {
        this.fireProjectileAt(targetX, targetY);
      }

      if (this.isEnraged) {
        this.scene.time.delayedCall(150, () => {
          if (this.active && this.state === 'ACTIVE') {
            this.fireProjectileAt(targetX, targetY - 15);
          }
        });
      }

      this.isAttacking = false;
    });
  }

  fireProjectileAt(tx, ty) {
    const projX = this.x + (this.direction * 20);
    const projY = this.y - 4;

    const angle = Phaser.Math.Angle.Between(projX, projY, tx, ty);
    const speed = this.config.projectileSpeed;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;

    const bullet = new Bullet(this.scene, projX, projY, this.direction);
    bullet.setVelocity(vx, vy);
    bullet.body.setAllowGravity(false);
    bullet.setTint(this.config.colorNum);

    if (this.scene.enemyProjectiles) {
      this.scene.enemyProjectiles.add(bullet);
    }
  }

  defeat() {
    if (this.state === 'DEFEATED') return;
    this.state = 'DEFEATED';

    this.body.enable = false;
    this.setVelocity(0, 0);

    if (this.healthBar) {
      this.healthBar.destroy();
      this.healthBar = null;
    }
    if (this.nameTag) {
      this.nameTag.destroy();
      this.nameTag = null;
    }
    if (this.shieldGraphic) {
      this.shieldGraphic.destroy();
      this.shieldGraphic = null;
    }

    // Camera shake & explosion series
    if (this.scene.cameras && this.scene.cameras.main) {
      this.scene.cameras.main.shake(400, 0.015);
      this.scene.cameras.main.flash(300, 255, 240, 200);
    }

    if (this.scene.audioSystem) {
      this.scene.audioSystem.playSFX(AUDIO_KEYS.ENEMY_DEFEAT || AUDIO_KEYS.LEVEL_COMPLETE);
    }

    // Boss defeat explosions
    for (let i = 0; i < 6; i++) {
      this.scene.time.delayedCall(i * 90, () => {
        const ox = (Math.random() - 0.5) * 40;
        const oy = (Math.random() - 0.5) * 30;
        const burst = this.scene.add.circle(this.x + ox, this.y + oy, 16, this.config.colorNum, 0.9);
        burst.setDepth(25);
        this.scene.tweens.add({
          targets: burst,
          scale: 2.2,
          alpha: 0,
          duration: 300,
          onComplete: () => burst.destroy()
        });
      });
    }

    // Floating boss score banner
    const scoreText = this.scene.add.text(this.x, this.y - 20, `🏆 BOSS DEFEATED!\n+${this.config.score}`, {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '11px',
      color: '#ffdd44',
      stroke: '#000000',
      strokeThickness: 4,
      align: 'center'
    }).setOrigin(0.5).setDepth(30);

    this.scene.tweens.add({
      targets: scoreText,
      y: scoreText.y - 35,
      alpha: 0,
      duration: 2500,
      ease: 'Power1',
      onComplete: () => scoreText.destroy()
    });

    // Fade out sprite
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleY: 0.1,
      duration: 600,
      ease: 'Power2',
      onComplete: () => {
        this.setVisible(false);
      }
    });

    // Notify scene
    this.scene.events.emit('BOSS_DEFEATED', {
      boss: this,
      score: this.config.score,
      x: this.x,
      y: this.y
    });

    // Award score
    if (this.scene.scoreSystem && typeof this.scene.scoreSystem.addScore === 'function') {
      this.scene.scoreSystem.addScore(this.config.score);
    }

    // Reveal / Activate the Goal Warp Beacon in the arena
    if (typeof this.scene.activateBossGoal === 'function') {
      this.scene.activateBossGoal();
    }
  }

  emitBossState() {
    this.scene.events.emit('BOSS_HEALTH_CHANGED', {
      boss: this,
      current: this.currentHealth,
      max: this.maxHealth,
      name: this.config.name,
      title: this.config.title,
      colorHex: this.config.colorHex,
      colorNum: this.config.colorNum
    });
  }

  reset(x = this.initialX, y = this.initialY) {
    this.setPosition(x, y);
    this.currentHealth = this.maxHealth;
    this.currentPhase = 1;
    this.state = 'ACTIVE';
    this.isEnraged = false;
    this.isAttacking = false;
    this.isCharging = false;
    this.isStaggered = false;
    this.isShieldActive = false;
    this.shieldDisabledTimer = 0;
    this.setVisible(true);
    this.setAlpha(1);
    this.setScale(1);
    this.clearTint();
    if (this.body) {
      this.body.enable = true;
    }
    if (!this.shieldGraphic && this.scene) {
      this.shieldGraphic = this.scene.add.graphics();
      this.shieldGraphic.setDepth(15);
    }
    this.renderHealthBar();
    this.emitBossState();
  }

  destroy(fromScene) {
    if (this.healthBar) {
      this.healthBar.destroy();
      this.healthBar = null;
    }
    if (this.nameTag) {
      this.nameTag.destroy();
      this.nameTag = null;
    }
    if (this.shieldGraphic) {
      this.shieldGraphic.destroy();
      this.shieldGraphic = null;
    }
    super.destroy(fromScene);
  }
}
