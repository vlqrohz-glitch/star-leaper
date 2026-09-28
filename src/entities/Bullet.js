/**
 * Bullet Entity - High-velocity projectile fired by Gunslingers
 */
export class Bullet extends Phaser.Physics.Arcade.Sprite {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {number} dir -1 for left, 1 for right
   */
  constructor(scene, x, y, dir = -1) {
    super(scene, x, y, 'bullet');

    this.scene = scene;
    this.dir = dir;
    this.speed = 280;
    this.isBullet = true;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setSize(10, 6);
    this.setDepth(15);
    this.initPhysics(this.dir);

    // Self-destruct after 3.2s
    this.lifespanTimer = scene.time.delayedCall(3200, () => {
      this.explode(false);
    });
  }

  initPhysics(dir) {
    if (dir !== undefined) this.dir = dir;
    if (this.body) {
      this.body.setAllowGravity(false);
      this.body.setGravityY(0);
      this.setVelocity(this.dir * this.speed, 0);
    }
    this.setFlipX(this.dir > 0);
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    const worldW = (this.scene && this.scene.levelData && this.scene.levelData.width) ? this.scene.levelData.width : 5000;
    if (this.x < -60 || this.x > worldW + 60 || this.y < -100 || this.y > 1000) {
      this.explode(false);
    }
  }

  explode(hit = false) {
    if (!this.active) return;
    if (this.lifespanTimer) {
      this.lifespanTimer.remove(false);
      this.lifespanTimer = null;
    }

    const cam = this.scene && this.scene.cameras && this.scene.cameras.main;
    const isVisibleOnCam = !cam || (this.x >= cam.worldView.x - 30 && this.x <= cam.worldView.right + 30);
    if (!hit && !isVisibleOnCam) {
      this.destroy();
      return;
    }

    // Visual impact burst
    const burst = this.scene.add.circle(this.x, this.y, 6, 0xfacc15, 0.9);
    burst.setDepth(16);
    this.scene.tweens.add({
      targets: burst,
      scale: 1.8,
      alpha: 0,
      duration: 180,
      onComplete: () => burst.destroy()
    });

    this.destroy();
  }
}
