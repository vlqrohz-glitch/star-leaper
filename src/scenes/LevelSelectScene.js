import { UI_CONFIG } from '../config/uiConfig.js';
import { DEFAULT_CHARACTER_ID } from '../config/characterConfig.js';
import { LevelCompletionSystem } from '../systems/LevelCompletionSystem.js';

export const LEVEL_CATALOG = [
  {
    index: 1,
    id: 'level_1',
    name: 'SECTOR ALPHA',
    theme: 'Celestial Frontier',
    difficulty: 'EASY ★☆☆☆☆',
    mechanics: 'Star Crystals • Drifter Drones • Aegis Core',
    colorHex: '#00f0ff',
    colorNum: 0x00f0ff
  },
  {
    index: 2,
    id: 'level_2',
    name: 'MOONFALL STATION',
    theme: 'Abandoned Orbital Station',
    difficulty: 'MEDIUM ★★☆☆☆',
    mechanics: 'Moving Platforms • Void Crawlers • Chrono Core',
    colorHex: '#38bdf8',
    colorNum: 0x38bdf8
  },
  {
    index: 3,
    id: 'level_3',
    name: 'NEBULA RIFT',
    theme: 'Colorful Cosmic Rift',
    difficulty: 'CHALLENGING ★★★☆☆',
    mechanics: 'Gravity Zones • Launch Pads • Orbital Sentinels',
    colorHex: '#c084fc',
    colorNum: 0xc084fc
  },
  {
    index: 4,
    id: 'level_4',
    name: 'EMBER CRATER',
    theme: 'Volcanic Alien Planet',
    difficulty: 'EXPERT ★★★★☆',
    mechanics: 'Falling Platforms • Hazard Magma • Rift Hoppers',
    colorHex: '#f97316',
    colorNum: 0xf97316
  },
  {
    index: 5,
    id: 'level_5',
    name: 'ZENITH RUINS',
    theme: 'Ancient Cosmic Civilization',
    difficulty: 'MASTER ★★★★★',
    mechanics: 'Energy Gates • Nebula Wisps • Warp Spire Climax',
    colorHex: '#facc15',
    colorNum: 0xfacc15
  },
  {
    index: 6,
    id: 'level_6',
    name: 'DUST DEVIL CANYON',
    theme: 'Wild West Desert Biome',
    difficulty: 'OUTLAW ★★★★★',
    mechanics: 'Pistol Gunslingers • Flying Dynamite • Sandstone Mesas',
    colorHex: '#eab308',
    colorNum: 0xeab308
  }
];

/**
 * LevelSelectScene.js - Sector Selection Screen
 * Allows jumping into any of the 6 sectors with the chosen operative.
 */
export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelectScene');
  }

  init(data) {
    this.characterId = data && data.characterId ? data.characterId : DEFAULT_CHARACTER_ID;
    this.currentIndex = data && data.levelIndex ? data.levelIndex - 1 : 0;
    this.selectedSubLevel = data && data.subLevel ? data.subLevel : 1;
  }

  create() {
    if (typeof window !== 'undefined' && window.syncActiveTabWithScene) {
      window.syncActiveTabWithScene('LevelSelectScene');
    }
    const w = this.cameras.main.width;
    const h = this.cameras.main.height;

    // Background
    this.add.rectangle(w / 2, h / 2, w, h, 0x070913);
    this.add.tileSprite(w / 2, h / 2, w, h, 'bg_layer_stars').setAlpha(0.65);

    // Title
    this.add.text(w / 2, 30, 'SELECT SECTOR', {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '18px',
      color: UI_CONFIG.COLOR_CYAN,
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

    // Touch Back Button for Mobile
    const backBtn = this.add.rectangle(60, 30, 90, 24, 0x1e293b, 0.9);
    backBtn.setStrokeStyle(1.5, 0x00f0ff, 0.7);
    this.add.text(60, 30, '◀ TITLE', {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '9px',
      color: '#00f0ff'
    }).setOrigin(0.5);
    backBtn.setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => this.scene.start('GameScene'));

    // Subtitle
    this.add.text(w / 2, 48, 'ALL 6 SECTORS & 10 STAGES UNLOCKED • SELECT COURSE OR BATTLE FINAL BOSS', {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '8px',
      color: '#ffdd44'
    }).setOrigin(0.5);

    // List of 6 Level Rows
    this.rows = [];
    const rowW = 620;
    const rowH = 34;
    const startY = 74;
    const spacingY = 38;

    LEVEL_CATALOG.forEach((lvl, idx) => {
      const cy = startY + idx * spacingY;
      const rowContainer = this.add.container(w / 2, cy);

      // Row panel box
      const box = this.add.rectangle(0, 0, rowW, rowH, 0x0f172a, 0.9);
      box.setStrokeStyle(1.5, 0x334155, 0.8);

      // Level number badge [1], [2], etc.
      const numText = this.add.text(-270, 0, `[SEC ${lvl.index}]`, {
        fontFamily: UI_CONFIG.FONT_FAMILY,
        fontSize: '9.5px',
        color: lvl.colorHex
      }).setOrigin(0.5);

      // Name & Theme
      const nameText = this.add.text(-220, -6, lvl.name, {
        fontFamily: UI_CONFIG.FONT_FAMILY,
        fontSize: '10.5px',
        color: '#ffffff'
      }).setOrigin(0, 0.5);

      const themeText = this.add.text(-220, 8, lvl.theme, {
        fontFamily: UI_CONFIG.BODY_FONT_FAMILY,
        fontSize: '10px',
        color: '#94a3b8'
      }).setOrigin(0, 0.5);

      // Star Performance Badge (1 - 3 Stars earned)
      const savedStars = LevelCompletionSystem.getSavedStars ? LevelCompletionSystem.getSavedStars(lvl.index) : 0;
      let starGlyph = '☆☆☆';
      let starColor = '#475569';
      if (savedStars === 3) {
        starGlyph = '★★★';
        starColor = '#facc15';
      } else if (savedStars === 2) {
        starGlyph = '★★☆';
        starColor = '#38bdf8';
      } else if (savedStars === 1) {
        starGlyph = '★☆☆';
        starColor = '#00f0ff';
      }

      const starsText = this.add.text(25, 0, starGlyph, {
        fontFamily: UI_CONFIG.FONT_FAMILY,
        fontSize: '11px',
        color: starColor
      }).setOrigin(0.5);

      // Difficulty Badge
      const diffText = this.add.text(140, -6, lvl.difficulty, {
        fontFamily: UI_CONFIG.FONT_FAMILY,
        fontSize: '7.5px',
        color: lvl.colorHex
      }).setOrigin(0, 0.5);

      // Mechanics summary
      const mechText = this.add.text(140, 8, lvl.mechanics, {
        fontFamily: UI_CONFIG.BODY_FONT_FAMILY,
        fontSize: '9.5px',
        color: '#64748b'
      }).setOrigin(0, 0.5);

      // Interactive Pointer Tag
      const selectTag = this.add.text(275, 0, idx === this.currentIndex ? '▶' : '', {
        fontFamily: UI_CONFIG.FONT_FAMILY,
        fontSize: '12px',
        color: '#ffdd44'
      }).setOrigin(0.5);

      rowContainer.add([box, numText, nameText, themeText, starsText, diffText, mechText, selectTag]);
      rowContainer.box = box;
      rowContainer.tag = selectTag;
      rowContainer.lvl = lvl;

      box.setInteractive({ useHandCursor: true });
      box.on('pointerdown', () => {
        if (this.currentIndex === idx) {
          // Double click launches mission
          this.launchLevel();
        } else {
          this.currentIndex = idx;
          this.updateRowHighlight();
          this.updateLaunchButton();
        }
      });

      this.rows.push(rowContainer);
    });

    this.updateRowHighlight();

    // 10 Sublevel Selector Chips (Stages 1 - 9 and Stage 10: FINAL BOSS)
    this.subLevelChips = [];
    const chipContainer = this.add.container(w / 2, 318);
    this.add.text(w / 2 - 290, 318, 'STAGE:', {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '8.5px',
      color: '#94a3b8'
    }).setOrigin(0.5);

    const chipStartX = -245;
    const chipSpacingX = 39;
    for (let s = 1; s <= 10; s++) {
      const isBoss = (s === 10);
      const cx = isBoss ? chipStartX + (s - 1) * chipSpacingX + 38 : chipStartX + (s - 1) * chipSpacingX;
      const chipW = isBoss ? 104 : 32;
      const chipH = 20;

      const chipBg = this.add.rectangle(cx, 0, chipW, chipH, 0x0f172a, 0.9);
      chipBg.setStrokeStyle(1.5, isBoss ? 0xef4444 : 0x334155, 0.9);

      const label = isBoss ? '10: BOSS ⚔️ 3K HP' : `[${s}]`;
      const chipText = this.add.text(cx, 0, label, {
        fontFamily: UI_CONFIG.FONT_FAMILY,
        fontSize: isBoss ? '7px' : '8px',
        color: isBoss ? '#ef4444' : '#e2e8f0'
      }).setOrigin(0.5);

      chipBg.setInteractive({ useHandCursor: true });
      chipBg.on('pointerdown', () => {
        this.selectedSubLevel = s;
        this.updateSubLevelHighlight();
        this.updateLaunchButton();
      });

      chipContainer.add([chipBg, chipText]);
      this.subLevelChips.push({ bg: chipBg, text: chipText, sub: s, isBoss });
    }

    this.updateSubLevelHighlight();

    // Large Launch Mission Button
    this.launchBtn = this.add.rectangle(w / 2, 362, 460, 32, 0x0284c7, 0.95);
    this.launchBtn.setStrokeStyle(2, 0x00f0ff, 1);
    this.launchBtnText = this.add.text(w / 2, 362, '🚀 LAUNCH MISSION ▶', {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '10px',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);

    this.launchBtn.setInteractive({ useHandCursor: true });
    this.launchBtn.on('pointerover', () => {
      this.launchBtn.setScale(1.03);
      this.launchBtnText.setScale(1.03);
    });
    this.launchBtn.on('pointerout', () => {
      this.launchBtn.setScale(1.0);
      this.launchBtnText.setScale(1.0);
    });
    this.launchBtn.on('pointerdown', () => this.launchLevel());

    // Quick Boss Mode Button
    this.bossShortcutBtn = this.add.rectangle(w / 2 + 285, 362, 100, 32, 0x7f1d1d, 0.95);
    this.bossShortcutBtn.setStrokeStyle(1.5, 0xfacc15, 1);
    const bossBtnText = this.add.text(w / 2 + 285, 362, '⚔️ BOSS (3K HP)', {
      fontFamily: UI_CONFIG.FONT_FAMILY,
      fontSize: '7.5px',
      color: '#facc15'
    }).setOrigin(0.5);
    this.bossShortcutBtn.setInteractive({ useHandCursor: true });
    this.bossShortcutBtn.on('pointerdown', () => {
      this.selectedSubLevel = 10;
      this.updateSubLevelHighlight();
      this.updateLaunchButton();
      this.launchLevel();
    });

    this.updateLaunchButton();

    // Bottom Navigation Help
    this.add.text(w / 2, 412, '[↑/↓] Sector  •  [←/→] Stage (1-10)  •  [ENTER/SPACE] Launch  •  [ESC] Back', {
      fontFamily: UI_CONFIG.BODY_FONT_FAMILY,
      fontSize: '11px',
      color: '#64748b'
    }).setOrigin(0.5);

    // Keyboard inputs
    this.input.keyboard.on('keydown-UP', () => this.moveSelection(-1));
    this.input.keyboard.on('keydown-DOWN', () => this.moveSelection(1));
    this.input.keyboard.on('keydown-W', () => this.moveSelection(-1));
    this.input.keyboard.on('keydown-S', () => this.moveSelection(1));
    this.input.keyboard.on('keydown-LEFT', () => this.moveSubLevel(-1));
    this.input.keyboard.on('keydown-RIGHT', () => this.moveSubLevel(1));
    this.input.keyboard.on('keydown-A', () => this.moveSubLevel(-1));
    this.input.keyboard.on('keydown-D', () => this.moveSubLevel(1));
    this.input.keyboard.on('keydown-ENTER', () => this.launchLevel());
    this.input.keyboard.on('keydown-SPACE', () => this.launchLevel());
    this.input.keyboard.on('keydown-ESC', () => this.goBack());

    // Number keys 1-6 for quick sector selection
    for (let i = 1; i <= LEVEL_CATALOG.length; i++) {
      this.input.keyboard.on(`keydown-${i}`, () => {
        this.currentIndex = i - 1;
        this.updateRowHighlight();
        this.updateLaunchButton();
      });
    }
  }

  moveSelection(delta) {
    this.currentIndex = (this.currentIndex + delta + LEVEL_CATALOG.length) % LEVEL_CATALOG.length;
    this.updateRowHighlight();
    this.updateLaunchButton();
  }

  moveSubLevel(delta) {
    this.selectedSubLevel = ((this.selectedSubLevel - 1 + delta + 10) % 10) + 1;
    this.updateSubLevelHighlight();
    this.updateLaunchButton();
  }

  updateLaunchButton() {
    if (!this.launchBtnText || !this.launchBtn) return;
    const curLevel = LEVEL_CATALOG[this.currentIndex];
    const isBoss = (this.selectedSubLevel === 10);

    if (isBoss) {
      this.launchBtn.setFillStyle(0x7f1d1d, 1);
      this.launchBtn.setStrokeStyle(2, 0xfacc15, 1);
      this.launchBtnText.setText(`⚔️ LAUNCH FINAL BOSS: SEC ${curLevel.index} • STAGE 10 (3000 HP) ⚔️`);
      this.launchBtnText.setColor('#facc15');
    } else {
      this.launchBtn.setFillStyle(0x0284c7, 0.95);
      this.launchBtn.setStrokeStyle(2, 0x00f0ff, 1);
      this.launchBtnText.setText(`🚀 LAUNCH MISSION: SEC ${curLevel.index} [${curLevel.name}] • STAGE ${this.selectedSubLevel} ▶`);
      this.launchBtnText.setColor('#ffffff');
    }
  }

  updateSubLevelHighlight() {
    if (!this.subLevelChips) return;
    this.subLevelChips.forEach(chip => {
      const isSel = chip.sub === this.selectedSubLevel;
      if (isSel) {
        chip.bg.setFillStyle(chip.isBoss ? 0x7f1d1d : 0x0284c7, 1);
        chip.bg.setStrokeStyle(2, chip.isBoss ? 0xfacc15 : 0x00f0ff, 1);
        chip.text.setColor(chip.isBoss ? '#facc15' : '#ffffff');
        chip.bg.setScale(1.06);
        chip.text.setScale(1.06);
      } else {
        chip.bg.setFillStyle(0x0f172a, 0.9);
        chip.bg.setStrokeStyle(1.5, chip.isBoss ? 0xef4444 : 0x334155, 0.85);
        chip.text.setColor(chip.isBoss ? '#ef4444' : '#94a3b8');
        chip.bg.setScale(1.0);
        chip.text.setScale(1.0);
      }
    });
  }

  updateRowHighlight() {
    this.rows.forEach((row, idx) => {
      const isSelected = idx === this.currentIndex;
      const lvl = row.lvl;
      if (isSelected) {
        row.box.setStrokeStyle(2, lvl.colorNum, 1);
        row.box.setFillStyle(0x1e293b, 0.98);
        row.tag.setText('▶');
        row.setScale(1.02);
      } else {
        row.box.setStrokeStyle(1, 0x334155, 0.6);
        row.box.setFillStyle(0x0f172a, 0.9);
        row.tag.setText('');
        row.setScale(1.0);
      }
    });
  }

  launchLevel() {
    const selectedLevel = LEVEL_CATALOG[this.currentIndex];
    this.scene.start('GameScene', {
      levelIndex: selectedLevel.index,
      subLevel: this.selectedSubLevel || 1,
      levelId: selectedLevel.id,
      characterId: this.characterId,
      skipTitle: true
    });
  }

  goBack() {
    this.scene.start('CharacterSelectScene', { characterId: this.characterId });
  }
}
