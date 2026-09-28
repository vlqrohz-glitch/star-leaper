/**
 * GravityZone - Spatial trigger area altering player gravity while overlapping
 */
export class GravityZone extends Phaser.GameObjects.TileSprite {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @param {number} [gravityScale=0.35]
   */
  constructor(scene, x, y, width = 128, height = 128, gravityScale = 0.35) {
    super(scene, x, y, width, height, 'gravity_zone_fx');

    this.scene = scene;
    this.gravityScale = gravityScale;

    scene.add.existing(this);
    scene.physics.add.existing(this, true); // Static trigger body

    this.setAlpha(0.65);
    this.setDepth(5);

    // Drifting background luminescence effect
    this.pulseTween = scene.tweens.add({
      targets: this,
      alpha: 0.85,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // In-world visual indicator label
    this.label = scene.add.text(x, y - (height / 2) + 12, '▲ LOW GRAV FIELD ▲', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '7px',
      color: '#c084fc',
      stroke: '#1e1b4b',
      strokeThickness: 2
    }).setOrigin(0.5).setDepth(6).setAlpha(0.9);

    // Glowing border edges
    this.border = scene.add.graphics().setDepth(6);
    this.renderBorders();
  }

  renderBorders() {
    if (!this.border) return;
    this.border.clear();
    const halfW = this.width / 2;
    const halfH = this.height / 2;
    // Outer field boundary
    this.border.lineStyle(1.5, 0xc084fc, 0.7);
    this.border.strokeRect(this.x - halfW, this.y - halfH, this.width, this.height);
    // Neon top & bottom bounds
    this.border.lineStyle(2.5, 0xe879f9, 0.95);
    this.border.lineBetween(this.x - halfW, this.y - halfH, this.x + halfW, this.y - halfH);
    this.border.lineBetween(this.x - halfW, this.y + halfH, this.x + halfW, this.y + halfH);
  }

  update(delta) {
    if (!this.active) return;
    this.tilePositionY -= 0.85 * (delta / 16.6); // continuous upward anti-gravity particle drift
  }

  /**
   * Applies low gravity to player while overlapping
   * @param {import('./Player.js').Player} player
   */
  onPlayerOverlap(player) {
    if (player) {
      player.gravityModifier = this.gravityScale;
      player.inGravityZone = true;
      // Gentle buoyancy lift during upward jump/motion
      if (player.body && player.body.velocity.y < 0) {
        player.body.velocity.y -= 25 * ((this.scene.game ? this.scene.game.loop.delta : 16.6) / 1000);
      }
    }
  }

  destroy(fromScene) {
    if (this.label) {
      this.label.destroy();
      this.label = null;
    }
    if (this.border) {
      this.border.destroy();
      this.border = null;
    }
    if (this.pulseTween) {
      this.pulseTween.stop();
      this.pulseTween = null;
    }
    super.destroy(fromScene);
  }
}

