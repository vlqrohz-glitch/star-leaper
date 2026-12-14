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

    // Overhead destination badge clearly marking this location as a respawn destination
    this.destinationBadge = scene.add.text(x, y - 26, '📍 CHECKPOINT\n▼ RESPAWN DESTINATION ▼', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '6.5px',
      color: '#38bdf8',
      stroke: '#000000',
      strokeThickness: 3,
      align: 'center'
    }).setOrigin(0.5, 1).setDepth(18);

    this.badgeTween = scene.tweens.add({
      targets: this.destinationBadge,
      y: y - 31,
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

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

    if (this.destinationBadge) {
      this.destinationBadge.setText('✅ RESPAWN DESTINATION SAVED');
      this.destinationBadge.setColor('#34d399');
    }

    if (this.scene) {
      this.scene.currentCheckpoint = { x: this.x, y: this.y - 8 };
      if (this.scene.uiSystem && typeof this.scene.uiSystem.setCheckpointStatus === 'function') {
        this.scene.uiSystem.setCheckpointStatus('📍 CHECKPOINT SAVED');
      }
    }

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
    if (this.destinationBadge) {
      this.destinationBadge.setText('📍 CHECKPOINT\n▼ RESPAWN DESTINATION ▼');
      this.destinationBadge.setColor('#38bdf8');
    }
  }

  destroy(fromScene) {
    if (this.pulseTween) {
      this.pulseTween.stop();
      this.pulseTween = null;
    }
    if (this.badgeTween) {
      this.badgeTween.stop();
      this.badgeTween = null;
    }
    if (this.destinationBadge) {
      this.destinationBadge.destroy();
      this.destinationBadge = null;
    }
    super.destroy(fromScene);
  }
}
