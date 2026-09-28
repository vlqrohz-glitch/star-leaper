import { Enemy } from './Enemy.js';
import { ENEMY_CONFIG } from '../config/enemyConfig.js';

/**
 * FastEnemy - High-speed agile skitterer
 * Moves swiftly across platforms; requires quick reflexes to stomp or shoot.
 * Awards +150 points.
 */
export class FastEnemy extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'fast_enemy');
    const cfg = ENEMY_CONFIG.FAST_ENEMY;
    this.scoreValue = cfg.score || 150;
    this.patrolSpeed = cfg.speed || 115;
    this.maxHealth = cfg.health || 15;
    this.currentHealth = this.maxHealth;
    this.setSize(cfg.width || 20, cfg.height || 16);
    this.setOffset(1, 1);
    this.renderHealthBar();
  }

  defeat() {
    this.config = { ...this.config, DEFEAT_SCORE: this.scoreValue };
    return super.defeat();
  }

  spawnScorePopup() {
    const popup = this.scene.add.text(this.x, this.y - 12, `+${this.scoreValue}`, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#facc15',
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
}
