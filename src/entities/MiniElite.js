import { Enemy } from './Enemy.js';
import { ENEMY_CONFIG, EnemyState } from '../config/enemyConfig.js';
import { Bullet } from './Bullet.js';

/**
 * MiniElite - Armored centurion sub-boss minion
 * Has heavy armor (60 HP), discharges ranged energy bolts, and awards +300 points.
 */
export class MiniElite extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'mini_elite');
    const cfg = ENEMY_CONFIG.MINI_ELITE;
    this.scoreValue = cfg.score || 300;
    this.patrolSpeed = cfg.speed || 45;
    this.maxHealth = cfg.health || 60;
    this.currentHealth = this.maxHealth;

    this.lastFireTime = 0;
    this.fireCooldown = 3200; // Fires energy blast every 3.2s
    this.setSize(cfg.width || 28, cfg.height || 26);
    this.setOffset(2, 2);
    this.renderHealthBar();
  }

  update(delta) {
    super.update(delta);
    if (this.state !== EnemyState.PATROLLING || !this.active) return;

    const now = this.scene.time ? this.scene.time.now : 0;
    const player = this.scene.player;

    if (now - this.lastFireTime > this.fireCooldown && player && player.active) {
      const dist = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
      if (dist < 340) {
        this.fireMiniBolt();
        this.lastFireTime = now;
      }
    }
  }

  fireMiniBolt() {
    if (!this.active || this.state === EnemyState.DEFEATED) return;

    const bx = this.x + (this.direction * 16);
    const by = this.y - 2;
    const bullet = new Bullet(this.scene, bx, by, this.direction);
    bullet.setVelocity(this.direction * 180, 0);
    bullet.body.setAllowGravity(false);
    bullet.setTint(0xfacc15);

    if (this.scene.enemyProjectiles) {
      this.scene.enemyProjectiles.add(bullet);
    }
  }

  defeat() {
    this.config = { ...this.config, DEFEAT_SCORE: this.scoreValue };
    return super.defeat();
  }

  spawnScorePopup() {
    const popup = this.scene.add.text(this.x, this.y - 14, `★ +${this.scoreValue} ★`, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '9px',
      color: '#ffdd44',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.scene.tweens.add({
      targets: popup,
      y: popup.y - 28,
      scale: 1.2,
      alpha: 0,
      duration: 800,
      ease: 'Power1',
      onComplete: () => popup.destroy()
    });
  }
}
