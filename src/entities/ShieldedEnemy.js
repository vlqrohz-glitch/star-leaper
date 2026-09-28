import { Enemy } from './Enemy.js';
import { ENEMY_CONFIG, EnemyState } from '../config/enemyConfig.js';

/**
 * ShieldedEnemy - Armored vanguard with frontal energy forcefield
 * Frontal attacks are deflected; must be attacked from behind or stomped from above.
 * Awards +200 points.
 */
export class ShieldedEnemy extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'shielded_enemy');
    const cfg = ENEMY_CONFIG.SHIELDED_ENEMY;
    this.scoreValue = cfg.score || 200;
    this.patrolSpeed = cfg.speed || 42;
    this.maxHealth = cfg.health || 30;
    this.currentHealth = this.maxHealth;

    this.isShieldActive = true;
    this.setSize(cfg.width || 24, cfg.height || 22);
    this.setOffset(1, 1);

    // Frontal shield aura graphic
    this.shieldGraphic = scene.add.graphics();
    this.shieldGraphic.setDepth(15);
    this.renderShieldAura();
    this.renderHealthBar();
  }

  update(delta) {
    super.update(delta);
    this.updateShieldAura();
  }

  renderShieldAura() {
    this.updateShieldAura();
  }

  updateShieldAura() {
    if (!this.shieldGraphic || !this.active || this.state === EnemyState.DEFEATED) {
      if (this.shieldGraphic) this.shieldGraphic.clear();
      return;
    }
    if (!this.isShieldActive) {
      this.shieldGraphic.clear();
      return;
    }

    // Viewport cull: only redraw arc if on-screen
    const cam = this.scene && this.scene.cameras && this.scene.cameras.main;
    if (cam && !cam.worldView.contains(this.x, this.y)) {
      if (Math.abs(this.x - cam.midPoint.x) > cam.width * 0.7) {
        this.shieldGraphic.clear();
        return;
      }
    }

    this.shieldGraphic.clear();
    // Draw glowing arc shield in front of enemy
    const shieldX = this.x + (this.direction * 12);
    const shieldY = this.y;

    this.shieldGraphic.lineStyle(2.5, 0x00f0ff, 0.9);
    this.shieldGraphic.beginPath();
    const startAngle = (this.direction > 0) ? -Math.PI / 3 : (2 * Math.PI / 3);
    const endAngle = (this.direction > 0) ? Math.PI / 3 : (4 * Math.PI / 3);
    this.shieldGraphic.arc(shieldX, shieldY, 14, startAngle, endAngle);
    this.shieldGraphic.strokePath();
  }

  /**
   * Evaluates if incoming damage is blocked by shield
   * @param {number} amount
   * @param {number} [attackerX]
   * @param {boolean} [isPiercing=false]
   * @returns {number}
   */
  takeDamage(amount = 10, attackerX = null, isPiercing = false) {
    if (this.state === EnemyState.DEFEATED || !this.active) return 0;

    // Check if attack hit the front shield
    if (this.isShieldActive && !isPiercing && attackerX !== null) {
      const isFromFront = (this.direction > 0 && attackerX > this.x) || (this.direction < 0 && attackerX < this.x);
      if (isFromFront) {
        // Shield deflects attack!
        this.deflectHit();
        return this.currentHealth;
      }
    }

    return super.takeDamage(amount);
  }

  deflectHit() {
    // Shield flare & spark effect
    if (this.shieldGraphic) {
      this.shieldGraphic.lineStyle(4, 0xffffff, 1);
      this.shieldGraphic.strokeCircle(this.x + (this.direction * 12), this.y, 16);
    }
    if (this.scene.audioSystem) {
      this.scene.audioSystem.playSFX('SHIELD_HIT');
    }

    // Floating DEFLECT banner
    const def = this.scene.add.text(this.x, this.y - 16, 'BLOCKED', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '7px',
      color: '#00f0ff',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);

    this.scene.tweens.add({
      targets: def,
      y: def.y - 12,
      alpha: 0,
      duration: 400,
      onComplete: () => def.destroy()
    });
  }

  defeat() {
    if (this.shieldGraphic) {
      this.shieldGraphic.destroy();
      this.shieldGraphic = null;
    }
    this.config = { ...this.config, DEFEAT_SCORE: this.scoreValue };
    return super.defeat();
  }

  spawnScorePopup() {
    const popup = this.scene.add.text(this.x, this.y - 12, `+${this.scoreValue}`, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#00f0ff',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);

    this.scene.tweens.add({
      targets: popup,
      y: popup.y - 24,
      alpha: 0,
      duration: 650,
      ease: 'Power1',
      onComplete: () => popup.destroy()
    });
  }

  destroy(fromScene) {
    if (this.shieldGraphic) {
      this.shieldGraphic.destroy();
      this.shieldGraphic = null;
    }
    super.destroy(fromScene);
  }

  reset(x = this.initialX, y = this.initialY) {
    this.isShieldActive = true;
    if (!this.shieldGraphic && this.scene) {
      this.shieldGraphic = this.scene.add.graphics();
      this.shieldGraphic.setDepth(15);
    }
    super.reset(x, y);
  }
}
