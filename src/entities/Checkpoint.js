/**
 * Checkpoint Entity - Mid-level respawn beacon
 * When touched by player, saves checkpoint position, plays activation chime,
 * and allows respawning here upon player death without losing collectibles or score.
 */
export class Checkpoint extends Phaser.Physics.Arcade.Sprite {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   */
  constructor(scene, x, y) {
    super(scene, x, y, 'checkpoint_beacon');

    this.scene = scene;
    this.initialX = x;
    this.initialY = y;
    this.isActivated = false;
    this.isCheckpoint = true;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setSize(22, 34);
    this.setOffset(1, 1);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.setDepth(11);

    // Subtle ambient pulsing tween
    this.pulseTween = scene.tweens.add({
      targets: this,
      scaleX: 1.05,
      scaleY: 1.05,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  activate() {
    if (this.isActivated) return false;
    this.isActivated = true;

    this.setTexture('checkpoint_active');

    // Chime & visual flash
    if (this.scene.audioSystem) {
      this.scene.audioSystem.playSFX('CHECKPOINT');
    }

    // Sparkle expansion ring
    const ring = this.scene.add.circle(this.x, this.y - 10, 20, 0x00f0ff, 0.8);
    ring.setDepth(20);
    this.scene.tweens.add({
      targets: ring,
      scale: 2.2,
      alpha: 0,
      duration: 500,
      onComplete: () => ring.destroy()
    });

    // Floating notification text
    const banner = this.scene.add.text(this.x, this.y - 28, '★ CHECKPOINT SAVED! ★', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '8px',
      color: '#00f0ff',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(25);

    this.scene.tweens.add({
      targets: banner,
      y: banner.y - 24,
      alpha: 0,
      duration: 1200,
      ease: 'Power1',
      onComplete: () => banner.destroy()
    });

    // Emit event
    this.scene.events.emit('CHECKPOINT_ACTIVATED', {
      checkpoint: this,
      x: this.x,
      y: this.y - 8
    });

    return true;
  }

  reset() {
    this.isActivated = false;
    this.setTexture('checkpoint_beacon');
  }

  destroy(fromScene) {
    if (this.pulseTween) {
      this.pulseTween.stop();
      this.pulseTween = null;
    }
    super.destroy(fromScene);
  }
}
