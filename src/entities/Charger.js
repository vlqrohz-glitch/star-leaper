import { Enemy } from './Enemy.js';
import { ENEMY_CONFIG, EnemyState } from '../config/enemyConfig.js';

/**
 * Charger - Aggressive ground mech
 * Patrols platforms; detects the player in line-of-sight and charges at high speed.
 * Awards +150 points.
 */
export class Charger extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'charger');
    const cfg = ENEMY_CONFIG.CHARGER;
    this.scoreValue = cfg.score || 150;
    this.patrolSpeed = cfg.speed || 50;
    this.chargeSpeed = cfg.chargeSpeed || 165;
    this.detectionRange = cfg.detectionRange || 220;
    this.maxHealth = cfg.health || 25;
    this.currentHealth = this.maxHealth;

    this.isCharging = false;
    this.chargeTimer = 0;
    this.setSize(cfg.width || 24, cfg.height || 20);
    this.setOffset(1, 1);
    this.renderHealthBar();
  }

  update(delta) {
    if (this.state === EnemyState.DEFEATED) return;

    const dt = delta / 1000;
    const player = this.scene.player;

    if (!this.isCharging && player && player.active && this.state === EnemyState.PATROLLING) {
      // Check line-of-sight & distance
      const dx = player.x - this.x;
      const dy = Math.abs(player.y - this.y);
      const isFacingPlayer = (this.direction > 0 && dx > 0) || (this.direction < 0 && dx < 0);

      if (isFacingPlayer && Math.abs(dx) <= this.detectionRange && dy <= 50) {
        this.triggerCharge();
      }
    }

    if (this.isCharging) {
      this.chargeTimer -= dt;
      this.setVelocityX(this.direction * this.chargeSpeed);
      this.setFlipX(this.direction > 0);

      // Check wall hit or edge during charge
      if ((this.body.blocked.left && this.direction < 0) || (this.body.blocked.right && this.direction > 0)) {
        this.endCharge();
        this.reverseDirection();
      } else {
        if (this.checkPlatformEdge()) {
          this.endCharge();
        }
      }

      if (this.chargeTimer <= 0) {
        this.endCharge();
      }
    } else if (this.state === EnemyState.PATROLLING) {
      this.setVelocityX(this.direction * this.patrolSpeed);
      this.setFlipX(this.direction > 0);

      if (this.body.blocked.left && this.direction < 0) {
        this.reverseDirection();
      } else if (this.body.blocked.right && this.direction > 0) {
        this.reverseDirection();
      }

      this.checkPlatformEdge();
    }

    this.updateHealthBarPosition();
  }

  triggerCharge() {
    this.isCharging = true;
    this.chargeTimer = 1.8;
    this.state = EnemyState.CHARGING;

    // Visual telegraph: red flash & exclamation mark
    this.setTint(0xff3333);
    const alertTag = this.scene.add.text(this.x, this.y - 20, '!', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '11px',
      color: '#ef4444',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.scene.tweens.add({
      targets: alertTag,
      y: alertTag.y - 14,
      alpha: 0,
      duration: 600,
      onComplete: () => alertTag.destroy()
    });
  }

  endCharge() {
    this.isCharging = false;
    this.state = EnemyState.PATROLLING;
    this.clearTint();
  }

  defeat() {
    this.endCharge();
    this.config = { ...this.config, DEFEAT_SCORE: this.scoreValue };
    return super.defeat();
  }

  spawnScorePopup() {
    const popup = this.scene.add.text(this.x, this.y - 12, `+${this.scoreValue}`, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#ef4444',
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

  reset(x = this.initialX, y = this.initialY) {
    this.endCharge();
    super.reset(x, y);
  }
}
