import { Enemy } from './Enemy.js';
import { ENEMY_CONFIG, EnemyState } from '../config/enemyConfig.js';

/**
 * SmallFlyer - Compact flying scout drone
 * Sweeps along horizontal and vertical sine waves; awards +150 points.
 */
export class SmallFlyer extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'small_flyer');
    const cfg = ENEMY_CONFIG.SMALL_FLYER;
    this.scoreValue = cfg.score || 150;
    this.patrolSpeed = cfg.speed || 60;
    this.amplitudeY = cfg.amplitudeY || 28;
    this.waveFreq = cfg.waveFreq || 0.0035;
    this.timeOffset = Math.random() * 1000;

    this.body.setAllowGravity(false);
    this.setSize(cfg.width || 20, cfg.height || 18);
    this.setOffset(1, 1);
    this.maxHealth = cfg.health || 15;
    this.currentHealth = this.maxHealth;
    this.renderHealthBar();
  }

  update(delta) {
    if (this.state !== EnemyState.PATROLLING) return;

    this.setVelocityX(this.direction * this.patrolSpeed);
    this.setFlipX(this.direction > 0);

    const now = (this.scene.time ? this.scene.time.now : 0) + this.timeOffset;
    this.y = this.initialY + Math.sin(now * this.waveFreq) * this.amplitudeY;

    if (this.body.blocked.left && this.direction < 0) {
      this.reverseDirection();
    } else if (this.body.blocked.right && this.direction > 0) {
      this.reverseDirection();
    }

    this.updateHealthBarPosition();
  }

  defeat() {
    this.config = { ...this.config, DEFEAT_SCORE: this.scoreValue };
    return super.defeat();
  }

  spawnScorePopup() {
    const popup = this.scene.add.text(this.x, this.y - 12, `+${this.scoreValue}`, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#c084fc',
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
    super.reset(x, y);
    if (this.body) {
      this.body.setAllowGravity(false);
    }
  }
}
