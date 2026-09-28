import { Enemy } from './Enemy.js';
import { ENEMY_CONFIG } from '../config/enemyConfig.js';

/**
 * SmallWalker - Ground-patrolling miniature drone
 * Patrols platforms, turns at edges, awards +100 points when defeated.
 */
export class SmallWalker extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'small_walker');
    const cfg = ENEMY_CONFIG.SMALL_WALKER;
    this.scoreValue = cfg.score || 100;
    this.patrolSpeed = cfg.speed || 48;
    this.maxHealth = cfg.health || 15;
    this.currentHealth = this.maxHealth;
    this.setSize(cfg.width || 20, cfg.height || 18);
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
      color: '#38bdf8',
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
