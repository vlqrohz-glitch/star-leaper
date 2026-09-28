/**
 * PerformanceMonitor.js - Lightweight Developer Performance Monitoring System
 * Tracks FPS, frame time delta, active enemies, active projectiles, and display object counts.
 * Toggled via [F3] key, window.togglePerfMonitor(), or '?perf=1' query parameter.
 * Hidden by default to ensure clean player presentation.
 */

export class PerformanceMonitor {
  /**
   * @param {Phaser.Scene} scene
   */
  constructor(scene) {
    this.scene = scene;
    this.visible = false;
    this.container = null;
    this.statsText = null;
    this.bgPanel = null;

    this.sampleInterval = 250; // Update display 4 times per second (prevents overhead)
    this.lastSampleTime = 0;
    this.frameCount = 0;
    this.accumulatedDelta = 0;
    this.currentFps = 60;
    this.currentDeltaMs = 16.6;

    this.checkUrlFlag();
  }

  checkUrlFlag() {
    try {
      if (typeof window !== 'undefined' && window.location && window.location.search) {
        const params = new URLSearchParams(window.location.search);
        if (params.has('perf') || params.has('debug')) {
          this.visible = true;
        }
      }
    } catch (e) {}
  }

  initialize() {
    this.destroy();

    // Container pinned to top-left with high depth
    this.container = this.scene.add.container(12, 75).setScrollFactor(0).setDepth(999);

    // Subtle dark glassmorphic backdrop
    this.bgPanel = this.scene.add.rectangle(0, 0, 160, 68, 0x070d18, 0.88).setOrigin(0, 0);
    this.bgPanel.setStrokeStyle(1.5, 0x00f0ff, 0.7);

    // Monospace diagnostic readout
    this.statsText = this.scene.add.text(8, 6, '', {
      fontFamily: '"Courier New", Courier, monospace',
      fontSize: '8.5px',
      color: '#38bdf8',
      lineSpacing: 3
    });

    this.container.add([this.bgPanel, this.statsText]);
    this.container.setVisible(this.visible);

    // Register F3 key for developer toggle
    if (this.scene.input && this.scene.input.keyboard) {
      this.toggleKey = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F3);
      this.toggleKey.on('down', () => this.toggle());
    }

    // Expose global controller
    if (typeof window !== 'undefined') {
      window.togglePerfMonitor = () => this.toggle();
      window.getPerfStats = () => this.getMetrics();
    }

    this.refreshText();
  }

  toggle() {
    this.visible = !this.visible;
    if (this.container) {
      this.container.setVisible(this.visible);
    }
    if (this.visible) {
      this.refreshText();
    }
    return this.visible;
  }

  show() {
    this.visible = true;
    if (this.container) this.container.setVisible(true);
    this.refreshText();
  }

  hide() {
    this.visible = false;
    if (this.container) this.container.setVisible(false);
  }

  /**
   * Per-frame performance sampling
   * @param {number} time
   * @param {number} delta
   */
  update(time, delta) {
    this.frameCount++;
    this.accumulatedDelta += delta;

    if (time - this.lastSampleTime >= this.sampleInterval) {
      if (this.frameCount > 0) {
        this.currentDeltaMs = this.accumulatedDelta / this.frameCount;
        this.currentFps = Math.round(1000 / Math.max(1, this.currentDeltaMs));
      }
      this.frameCount = 0;
      this.accumulatedDelta = 0;
      this.lastSampleTime = time;

      if (this.visible && this.statsText) {
        this.refreshText();
      }
    }
  }

  getMetrics() {
    const enemies = (this.scene.enemies && this.scene.enemies.getChildren)
      ? this.scene.enemies.getChildren().filter(e => e.active && e.state !== 'DEFEATED').length
      : 0;

    const playerBullets = (this.scene.playerProjectiles && this.scene.playerProjectiles.getChildren)
      ? this.scene.playerProjectiles.getChildren().filter(p => p.active).length
      : 0;

    const enemyBullets = (this.scene.enemyProjectiles && this.scene.enemyProjectiles.getChildren)
      ? this.scene.enemyProjectiles.getChildren().filter(p => p.active).length
      : 0;

    const objectCount = (this.scene.children && this.scene.children.list)
      ? this.scene.children.list.length
      : 0;

    return {
      fps: this.currentFps,
      deltaMs: parseFloat(this.currentDeltaMs.toFixed(1)),
      enemies,
      playerBullets,
      enemyBullets,
      totalProjectiles: playerBullets + enemyBullets,
      objectCount
    };
  }

  refreshText() {
    if (!this.statsText) return;
    const m = this.getMetrics();
    const fpsColor = m.fps >= 55 ? '#22c55e' : (m.fps >= 40 ? '#facc15' : '#ef4444');

    this.statsText.setText(
      `⚡ PERF [F3]:\n` +
      `FPS:    ${m.fps} (${m.deltaMs}ms)\n` +
      `FOES:   ${m.enemies} | PROJ: ${m.totalProjectiles}\n` +
      `OBJS:   ${m.objectCount}`
    );
    this.statsText.setColor(fpsColor);
  }

  destroy() {
    if (this.toggleKey) {
      this.toggleKey.removeAllListeners();
      this.toggleKey = null;
    }
    if (this.container) {
      this.container.destroy();
      this.container = null;
    }
    this.statsText = null;
    this.bgPanel = null;
  }
}
