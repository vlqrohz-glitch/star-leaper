/**
 * ComboSystem - Enemy defeat chain & score multiplier system
 * Tracks rapid enemy defeats within a 3.5s window, providing 1x to 5x score multipliers.
 */
export class ComboSystem {
  /**
   * @param {Phaser.Scene} scene
   */
  constructor(scene) {
    this.scene = scene;
    this.currentCombo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.comboWindow = 3.5; // Seconds window to chain next kill
    this.maxMultiplier = 5;

    this.bindEvents();
  }

  bindEvents() {
    this.onEnemyDefeated = (data) => {
      this.registerDefeat(data);
    };
    this.scene.events.on('ENEMY_DEFEATED', this.onEnemyDefeated);
  }

  unbindEvents() {
    if (this.onEnemyDefeated) {
      this.scene.events.off('ENEMY_DEFEATED', this.onEnemyDefeated);
    }
  }

  /**
   * Advances combo count upon enemy defeat
   * @param {{ enemy?: any, score?: number, x?: number, y?: number }} data
   * @returns {number} Multiplier applied
   */
  registerDefeat(data = {}) {
    this.currentCombo = Math.min(this.maxMultiplier, this.currentCombo + 1);
    if (this.currentCombo > this.maxCombo) {
      this.maxCombo = this.currentCombo;
    }
    this.comboTimer = this.comboWindow;

    const multiplier = this.currentCombo;
    const x = (data && typeof data.x === 'number') ? data.x : (this.scene.player ? this.scene.player.x : 200);
    const y = (data && typeof data.y === 'number') ? data.y : (this.scene.player ? this.scene.player.y : 200);

    // Floating Combo Indicator Popup if combo >= 2
    if (this.currentCombo >= 2) {
      this.spawnComboPopup(x, y - 24, this.currentCombo);
      if (this.scene.audioSystem) {
        this.scene.audioSystem.playSFX('COMBO_UP');
      }
    }

    this.scene.events.emit('COMBO_UPDATED', {
      combo: this.currentCombo,
      multiplier: this.currentCombo,
      timer: this.comboTimer,
      maxCombo: this.maxCombo
    });

    return multiplier;
  }

  /**
   * Called in scene update loop to manage combo expiration timer
   * @param {number} dt Delta time in seconds
   */
  update(dt) {
    if (this.currentCombo > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.currentCombo = 0;
        this.comboTimer = 0;
        this.scene.events.emit('COMBO_UPDATED', {
          combo: 0,
          multiplier: 1,
          timer: 0,
          maxCombo: this.maxCombo
        });
      }
    }
  }

  /**
   * Spawns animated floating combo banner
   * @param {number} x
   * @param {number} y
   * @param {number} count
   */
  spawnComboPopup(x, y, count) {
    const colors = ['#38bdf8', '#00f0ff', '#facc15', '#f97316', '#ef4444'];
    const col = colors[Math.min(colors.length - 1, count - 1)];

    const text = this.scene.add.text(x, y, `COMBO x${count}!`, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: count >= 4 ? '11px' : '9px',
      color: col,
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(26);

    this.scene.tweens.add({
      targets: text,
      y: y - 26,
      scaleX: 1.3,
      scaleY: 1.3,
      alpha: 0,
      duration: 650,
      ease: 'Back.easeOut',
      onComplete: () => text.destroy()
    });
  }

  getMultiplier() {
    return Math.max(1, this.currentCombo);
  }

  getCurrentCombo() {
    return this.currentCombo;
  }

  getMaxCombo() {
    return this.maxCombo;
  }

  getComboTimer() {
    return this.comboTimer;
  }

  reset() {
    this.currentCombo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.scene.events.emit('COMBO_UPDATED', {
      combo: 0,
      multiplier: 1,
      timer: 0,
      maxCombo: 0
    });
  }
}
