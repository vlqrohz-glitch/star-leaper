# Star-Leaper: Orion Odyssey

An original 2D side-scrolling platformer built from scratch using **Phaser 3.80.1** and modern **JavaScript ES Modules**, featuring responsive Mario-inspired platforming physics, modular multi-sector progression, 6 small enemy archetypes, chain combo scoring, Super Jump ability, and a multi-phase 3000 HP Final Boss encounter.

---

## Current Development Status
- **Current Stage**: **STAGE 13: FULL PERFORMANCE ARCHITECTURE, LAG ELIMINATION & SAFETY MONITORING PASS**
- **Status**: **COMPLETED AND VERIFIED (19/19 Automated Test Suites Passing, 435+ Assertions)**
- **Key Additions**:
  - **Gameplay Audit & Bug-Fix Pass**: Strictly horizontal projectile velocity (`vy === 0`), muzzle alignment (`MUZZLE_OFFSET_X: 18`, `MUZZLE_OFFSET_Y: -2`), safe Arcade Physics groups without StaticBody conflicts, and complete elimination of score-farming exploits upon checkpoint respawn.
  - **Multi-Sector Level Structure**: 6 Sectors with 10 distinct courses each (60 courses total), featuring vertical courses, moving platforms, falling platforms, gravity lift zones, launch thrusters, energy gates, and boss encounter arenas.
  - **6 Small Enemy Archetypes**: Small Walker (+100 pts), Small Flyer (+150 pts), Charger (+150 pts), Shielded Enemy (+200 pts with frontal arc deflector), Fast Enemy (+150 pts), and Mini Elite (+300 pts, 60 HP, ranged energy bolts).
  - **Chain Combo Multiplier**: Rapid kills within a 3.5s window yield up to 5x score multipliers with dynamic animated popups and HUD meter.
  - **Super Jump Ability**: Activated via `[X]`, `[V]`, or `[Down + Jump]`, launching the operative at `-490 px/s` with dual thruster particles, cyan shockwave rings, and 2.2s cooldown.
  - **Multi-Phase Final Boss & Arena**: 3000 HP arena titan with strictly clamped damage (50–200 HP per hit), Phase 1 ground stomps, Phase 2 Forcefield Shield, Phase 3 Enraged Ramming Charge, and wall-hit stagger vulnerability (+50% damage).
  - **Final Level All-Weapons Unlock & Tactical Boss Combat**: Final boss arena unlocks all weapons in the operative arsenal, featuring unique tactics (Shotgun point-blank stagger, Chrono slow, Dynamite interrupt, Photon Rifle / Hyper Laser shield piercing).
  - **Checkpoint & Secret Areas**: Mid-level waystations with instant respawn (preserving defeated enemy states to prevent farming) and high secret caches reached via Super Jump rewarding bonus scores and exploration fanfare.
  - **Level Results Screen & Rank System**: Detailed performance audit screen showing Score, Enemies Defeated, Crystals Collected, Combo, Deaths, Time, Secrets Found, Health Remaining, and overall Performance Rank (S / A / B / C).

---

## Complete Core Gameplay Loop

```text
Title / Start Screen ("PRESS ENTER TO START" + Ambient Drone)
              ↓
Start at Spawn Pad (X: 80, Y: 360)
              ↓
Explore Sector Alpha (2400x450 + Space Synth Arpeggio)
              ↓
Collect Star Crystals (+100 pts Floating Feedback & Chime)
              ↓
Stomp Drifter Drones (+200 pts Floating Feedback, Shake & Crunch)
              ↓
Collect Aegis Core Power-Up (5.0s Shield Aura Surge & HUD Warning Pulse)
              ↓
Manage Shields & Lives via Modernized Compact HUD
              ↓
Reach Warp Gate Beacon (X: 2300, Y: 330 + Cosmic Chime)
              ↓
Level Complete! (Snapshot Statistics & Victory Fanfare)
              ↓
Restart Cleanly via [R] Key (Instant Fresh Run & Audio Reset)
```

---

## Features Implemented

### 1. Foundation & Engine (Stage 1)
- **Framework**: Phaser 3.80.1 Arcade Physics engine running in pure ES Modules without npm/bundler dependencies.
- **Procedural Graphics**: Crisp custom pixel art generated dynamically via HTML5 Canvas (Player suit, cyber-slate ground blocks, floating neon platforms, starfield grid).

### 2. Player Movement Physics (Stage 2)
- **Acceleration & Deceleration**: Smooth ground acceleration (`1100 px/s²`) and friction braking (`1300 px/s²`) up to terminal speed (`230 px/s`).
- **Air Control**: Dedicated airborne acceleration (`600 px/s²`) preserving forward momentum.
- **Variable Jump Height**: Tapping jump yields a low hop; holding jump sustains upward lift (`JUMP_HOLD_TIME: 0.16s`). Early release dampens velocity by `0.45x`.
- **Coyote Time & Jump Buffering**: `0.13s` ledge grace window and `0.12s` pre-landing jump buffer.
- **Movement State Machine**: Exposes `IDLE`, `RUNNING`, `JUMPING`, and `FALLING`.

### 3. Level & Camera System (Stage 3)
- **Sector Alpha (Level 1)**: Expansive `2400x450` world defined in modular data format (`src/levels/level1.js`).
- **Smooth Camera Tracking**: Horizontal tracking with interpolation (`lerpX: 0.08`, `lerpY: 0.03`) and `60x40` deadzone.
- **World Boundaries**: Strict camera clamping inside `[0, 0, 2400, 450]`.
- **Death Zone & Respawn**: Falling below `y: 480` flashes the camera and triggers the unified death and respawn pipeline.

### 4. Collectibles & Scoring System (Stage 4)
- **Star Crystals**: 20 faceted celestial crystals scattered across Sector Alpha (ground sprints, jump arcs, and over chasm gaps).
- **Decoupled ScoreSystem**: Tracks score points (`+100` per crystal, `+200` per enemy defeat), crystals collected, and emits reactive events.
- **Visual Feedback**: Floating score popups (`+100`), upward scale-pop animation, and audio event hooks.
- **Persistent Progress**: Collected crystals remain collected across player deaths.

### 5. Enemies & Basic Combat (Stage 5)
- **Drifter Drone**: Autonomous hovering patrol robot with metallic chassis, pulsating crimson optic eye, and dual thrusters.
- **Platform Edge & Wall Awareness**: Intelligently senses the boundaries of supporting platforms and walls, reversing patrol direction smoothly without falling or jittering.
- **Stomp Mechanic**: Landing on top of an enemy while falling (`vy > 0`) defeats the drone with a squash animation, grants an upward bounce impulse (`-280 px/s`), and awards `+200` points.
- **Side Impact & Knockback**: Colliding from the side triggers a knockback impulse (`±180 px/s` horizontal, `-160 px/s` vertical) and 1.0s invulnerability flicker.

### 6. Player Health & Lives System (Stage 6)
- **HealthSystem (`HealthSystem.js`)**: Manages 3 shield units (`MAX_HEALTH: 3`). Side collisions deduct 1 unit per hit. Duplicate hits during invulnerability are blocked.
- **LivesSystem (`LivesSystem.js`)**: Tracks remaining player attempts (`STARTING_LIVES: 3`). When health drops to 0 or player falls into a pit, 1 life is deducted.
- **Unified Death & Respawn Pipeline**: Respawns the player after 500ms at the start pad with full shield and 1.5s post-respawn invulnerability. If all lives are lost, triggers the `GAME OVER` overlay.

### 7. Level Completion & Goal System (Stage 7)
- **Warp Gate Beacon (`src/entities/Goal.js`)**: Interactive beacon entity with idle oscillation and celebratory expansion pulse at level terminus `(X: 2300, Y: 330)`.
- **LevelCompletionSystem (`src/systems/LevelCompletionSystem.js`)**: Single-fire completion manager that compiles performance statistics and emits `LEVEL_COMPLETE`.
- **Level Complete Overlay**: Freezes player movement, disables enemy damage and collectibles, and displays final score, crystals gathered, enemies stomped, remaining shields, and lives.
- **Full Level Restart (`R` key)**: Pressing `R` cleanly resets completion states, health, lives, score, crystals, enemies, and player for a fresh attempt.

### 8. Power-Ups System (Stage 8)
- **PowerUpSystem (`src/systems/PowerUpSystem.js`)**: Manages active power-ups, duration timers (5000ms), duration refresh upon collecting additional cores, and automatic expiration.
- **Aegis Core Artifact (`src/entities/PowerUp.js`)**: Procedural celestial energy artifacts at `(620, 300)` and `(1420, 250)` with smooth sine-wave bobbing and pickup feedback.
- **Combat Immunity Integration**: Enemy collision damage is completely blocked during active Aegis with zero shield or life loss; player shield aura provides clear visual feedback.
- **HUD Power-Up Indicator**: Camera-pinned live timer display (`AEGIS: ACTIVE  4.8s` or `AEGIS: --`).
- **Clean Boundary Enforcement**: Active power-up clears upon death or Game Over; power-up collection and timers freeze upon reaching level completion.

### 9. UI, Menus & Game-State Presentation (Stage 9)
- **UISystem (`src/systems/UISystem.js`)**: Centralized presentation manager isolating all UI elements into screen-pinned containers (`scrollFactor: 0`, depths 50 and 100).
- **Centralized UI Design System (`src/config/uiConfig.js`)**: Cohesive typography, layout metrics, transition timings, and curated sci-fi color palette.
- **Title / Start Screen**: Atmospheric overlay with cybernetic panel and pulsing `PRESS ENTER TO START` callout that pauses world physics until activated.
- **Modernized Compact HUD**: Dual-line camera-pinned overlay showing zero-padded score (`000000`), star crystals (`00 / 20`), segmented shields (`[■■■] 3/3`), lives (`3`), and live Aegis timer with $\le 1000\text{ms}$ amber warning alert.
- **Cohesive Game Over & Level Complete Screens**: Dedicated modals enforcing strict single-screen exclusivity with complete final run statistics.
- **Zero-State Duplication**: Presentation layer is strictly view-only, querying engine systems without storing or duplicating authoritative gameplay state.

### 10. Audio & Feedback System (Stage 10)
- **AudioSystem (`src/systems/AudioSystem.js`)**: Centralized audio manager and procedural Web Audio synthesizer creating custom sound effects and ambient melodic music states without external asset dependencies.
- **FeedbackSystem (`src/systems/FeedbackSystem.js`)**: Centralized visual juice controller driving restrained camera screen shakes, temporary player color flashes, energy aura pulses, and floating score popups.
- **Centralized Audio Configuration (`src/config/audioConfig.js`)**: Volume constants (`MASTER_VOLUME: 0.7`, `SFX_VOLUME: 0.8`, `MUSIC_VOLUME: 0.4`), logical sound keys, music states, and screen shake metrics.
- **Audio Mute Support**: Real-time mute toggling via the `M` key with clean gain ramp attenuation.
### 11. Fullscreen Engine & Responsive Letterboxing
- **Distortion-Free Scaling**: Eliminated aggressive CSS stretching overrides (`width: 100% !important; height: 100% !important;`) on `#game-container canvas`, applying modern CSS letterbox containment (`max-width: 100%; max-height: 100%; object-fit: contain;`).
- **Phaser 3.80.1 Integration**: `Scale.FIT` and `Scale.CENTER_BOTH` dynamically adapt to any screen resolution while strictly preserving the pristine 16:9 aspect ratio with clean letterboxing bars.
- **Global Key & UI Binding**: Pressing `F` or clicking the top-bar `⛶ FULLSCREEN [F]` button instantly toggles fullscreen mode with automatic state tracking across `fullscreenchange` and vendor events.

### 12. Operative Dossier & Character Sheet (`CharacterSheetScene.js`)
- **Inspection Pedestal**: Features an active holographic examination bay rendering the operative wearing their equipped outfit variant alongside their animated companion pet.
- **Attribute Visualizer**: Bar meters tracking Ground Speed, Jump Lift, Air Agility, and Shield HP durability across all playable operatives (Nova, Zenith, Atlas, Lumen).
- **Loadout Status**: Direct readouts of currently equipped passive perk modules and active companion pets.
- **Seamless Navigation**: Switch between operatives via `[←/→]`, deploy directly via `[ENTER]`, or jump straight into the Cosmic Shop with `[S]`.

### 13. Cosmic Shop & Progression Economy (`ShopScene.js`)
- **Star Crystal Economy**: Collecting crystals in levels directly funds your persistent wallet balance. Initial balance starts at 500 ★ for instant customization.
- **Outfits Catalog**: 5 customizable flight suits per operative with procedurally synthesized pixel textures:
  - *Standard Issue* (Default flight suit)
  - *Solar Flare* (Molten crimson insulation armor with thermonuclear gold visor)
  - *Cyber Void* (Stealth-coated carbon composite plate laced with ultraviolet conduits)
  - *Neon Pulse* (High-frequency luminescent synthwave armor)
  - *Stellar Gold* (Legendary ceremonial commander plate forged from auric alloy)
- **Passive Perks Catalog**: Equippable gameplay modifiers:
  - *Magnet Core*: Pulls Star Crystals towards the player within a 120px magnetic radius.
  - *Reinforced Plating*: Grants +1 extra maximum shield hit point capacity.
  - *Boost Thrusters*: Grants +12% movement speed and +8% jump lift.
  - *Lucky Stars*: Grants +50 bonus score points and extra crystal payout per pickup.
- **Companion Pets Catalog**: Autonomous stardust-trailing familiars that accompany the player:
  - *Cosmo the Pup*: Loyal celestial puppy with glowing neon ears and tail.
  - *Orb-E Drone*: Autonomous hovering reconnaissance companion with a pulsing cyan optical lens.
  - *Chrono Owl*: Ancient biomechanical owl with golden plumage and chronal temporal tail feathers.
  - *Star-Kitten*: Mischievous stardust kitten with pink luminescent ears and playful harmonic bobbing.
- **Storage Persistence**: State seamlessly persists in `sessionStorage` with graceful fallback across scene reloads.

### 12. Weapons, Ballistics & Shooting Controls
- **Shooting Controls**: Primary Fire: **[E]** key (or secondary **[F]** key / virtual touch button). Equip / Cycle: **[Q]** key. Direct Weapon Select: **[1 - 9]** keys. Arsenal Inventory: **[I]** key.
- **Horizontal Projectile Physics**: All firearm projectiles maintain strictly horizontal trajectories (`velocityY = 0`, `allowGravity = false`) at speeds from 680 to 940 px/s.
- **Player Facing & Symmetrical Muzzle Offset**: Projectile direction is dictated by a single source of truth (`player.facing === 'left' ? -1 : 1`), spawning cleanly from `MUZZLE_OFFSET_X = 18` and `MUZZLE_OFFSET_Y = -2`.
- **Stationary & Airborne Firing**: Shooting while stationary preserves the player's last facing direction. Jumping and falling do not deflect the horizontal bullet trajectory.
- **Technical Documentation**: See [`docs/WEAPONS_AND_PROJECTILES.md`](file:///c:/Users/muiz.hameed/.gemini/antigravity-ide/scratch/star-leaper/docs/WEAPONS_AND_PROJECTILES.md).

---

## How to Run the Project

The project is zero-dependency and served locally via PowerShell:

1. **Configure Local Domain `starleaper.io` (One-Time Setup)**:
   - Double-click **`setup_starleaper_domain.bat`** (or run `powershell -ExecutionPolicy Bypass -File .\setup_starleaper_domain.ps1` as Administrator).
   - This maps `starleaper.io` to `127.0.0.1` in your Windows hosts file and flushes the DNS cache.
2. **Launch the Game Server**:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\server.ps1 -Port 8080
   ```
3. **Open in Your Browser**:
   - **[http://starleaper.io:8080/](http://starleaper.io:8080/)** (or **[http://starleaper.io/](http://starleaper.io/)**)
   - Local fallback: **[http://127.0.0.1:8080/](http://127.0.0.1:8080/)**

---

## Controls

| Key | Action | Description |
|---|---|---|
| `Enter` / `Space` | Start / Confirm | Dismisses Title Screen, confirms shop/sheet selections |
| `←` / `A` | Move Left | Smooth acceleration to maximum ground speed |
| `→` / `D` | Move Right | Smooth acceleration to maximum ground speed |
| `↑` / `W` / `Space` | Jump & Double Jump | Variable jump height; tap again in mid-air to Double Jump |
| `F` | Fullscreen Toggle | Toggles distortion-free 16:9 fullscreen mode |
| `ESC` | Pause / Back | Opens the Pause Menu or returns to previous screen |
| `C` | Character Sheet | Opens the Operative Dossier from menus or in-game pause |
| `S` | Cosmic Shop | Opens the Cosmic Shop from Character Select or Character Sheet |
| `1` - `5` | Quick Select | Category tabs in Shop; direct sector select in Level Select |
| `R` | Restart Level | Clean level reset (entities, audio, shields, lives) |
| `M` | Toggle Mute | Silences / restores all sound effects and background music |

---

## Project Structure

```
star-leaper/
├── index.html                      # Arcade frame container & canvas viewport
├── server.ps1                      # Zero-dependency local development HTTP server
├── validate_stage10.ps1            # Automated Stage 10 test verification script
├── test_stage10.html               # Browser-based Stage 10 test suite
├── README.md                       # Project documentation & run guide
├── PROJECT_PLAN.md                 # 10-Stage development roadmap & progress tracker
├── CHANGELOG.md                    # Detailed stage-by-stage release log
├── docs/
│   ├── HEALTH_AND_LIVES.md         # Technical architecture for health, lives & respawn
│   ├── LEVEL_COMPLETION.md         # Technical architecture for goal and completion
│   ├── POWERUPS.md                 # Technical architecture for power-ups and Aegis Core
│   ├── UI_SYSTEM.md                # Technical architecture for UI, HUD & Game-State presentation
│   └── AUDIO_AND_FEEDBACK.md       # Technical architecture for Audio and Feedback systems
├── lib/
│   └── phaser.min.js               # Phaser 3.80.1 runtime library
└── src/
    ├── main.js                     # Game entry point and bootstrap
    ├── config/
    │   ├── gameConfig.js           # Resolution (800x450), Arcade physics config
    │   ├── playerConfig.js         # Movement tuning (speed, accel, jump, coyote)
    │   ├── playerHealthConfig.js   # Health, lives, damage, respawn delay constants
    │   ├── powerUpConfig.js        # Power-up types, duration (5.0s), bobbing tuning
    │   ├── uiConfig.js             # UI states, colors, layout metrics, timing constants
    │   ├── audioConfig.js          # Volumes, audio keys, music states, shake constants
    │   ├── collectibleConfig.js    # Crystal score values, bobbing, animation timing
    │   └── enemyConfig.js          # Drone patrol speed, bounce, knockback, score
    ├── entities/
    │   ├── Player.js               # Orion entity (movement, jump, super jump, combat, invulnerability)
    │   ├── Enemy.js                # Base Drone entity (patrol AI, edge turn, defeat)
    │   ├── SmallWalker.js          # Ground patrol small walker (+100 pts)
    │   ├── SmallFlyer.js           # Aerial sine-wave flyer (+150 pts)
    │   ├── Charger.js              # Aggro patrol charger with high-speed ramming (+150 pts)
    │   ├── ShieldedEnemy.js        # Frontal arc deflector forcefield vanguard (+200 pts)
    │   ├── FastEnemy.js            # High-velocity skitterer drone (+150 pts)
    │   ├── MiniElite.js            # Armored centurion firing energy bolts (+300 pts, 60 HP)
    │   ├── Boss.js                 # Multi-phase 3000 HP sector boss (shield, enrage, charge, stagger)
    │   ├── Checkpoint.js           # Mid-level holographic respawn beacon
    │   ├── PowerUp.js              # Power-up entity (bobbing, collection, reset)
    │   ├── Collectible.js          # Star Crystal entity (overlap, floating popup, reset)
    │   └── Goal.js                 # Warp Gate Beacon entity (pulse, trigger, reset)
    ├── scenes/
    │   ├── BootScene.js            # Procedural canvas textures generator
    │   └── GameScene.js            # Main world scene (platforms, camera, HUD, audio loop)
    ├── systems/
    │   ├── InputSystem.js          # Unified keyboard input abstraction (WASD, Arrows, X/V Super Jump)
    │   ├── ComboSystem.js          # Chain defeat scoring multiplier (1x-5x, 3.5s window)
    │   ├── ScoreSystem.js          # Decoupled score and collectible counter state
    │   ├── HealthSystem.js         # Decoupled shield/health tracking and damage logic
    │   ├── LivesSystem.js          # Decoupled life allocations and Game Over triggers
    │   ├── PowerUpSystem.js        # Decoupled power-up timer and state manager
    │   ├── LevelCompletionSystem.js# Decoupled level completion, stats & S/A/B/C rank manager
    │   ├── UISystem.js             # Decoupled HUD, Title, Game Over, and Completion presentation
    │   ├── PerformanceMonitor.js   # Developer performance telemetry (FPS, delta ms, entity counts)
    │   ├── AudioSystem.js          # Decoupled procedural audio engine & music synthesizer
    │   └── FeedbackSystem.js       # Decoupled screen shake, flash & floating score feedback
    └── levels/
        ├── levelManager.js         # 6 Sectors x 10 Stages procedural & boss resolver
        ├── level1.js - level6.js   # Sector baseline course layouts
        └── index.js                # Canonical level exports
```

---

## Controls & Keybindings

| Key / Input | Action | Details |
|---|---|---|
| **A / D** or **Left / Right** | Move Horizontally | Acceleration, dynamic deceleration, and air control |
| **W / Space / Up** | Jump | Variable jump height, jump buffering, and coyote grace |
| **X / V** or **Down + Jump** | **Super Jump** | High-velocity `-490 px/s` boost with thruster particles (2.2s cooldown) |
| **F** or **E** | Fire Weapon | Strictly horizontal projectile trajectory (`vy = 0`) matching facing |
| **Q** | Equip / Collect | Collect or pick up nearby world arsenal items |
| **1 - 9** | Switch Weapons | Direct inventory weapon hotkeys (All unlocked on final stage) |
| **Tab** or **I** | Inventory / Arsenal | Opens weapons and modules dossier |
| **B** | Scoreboard | Toggles leaderboard records and high score modal |
| **R** | Restart Level | Clean level reset restoring positions, crystals, and score |
| **M** or **P** | Mute Audio / Pause | Toggles global audio synthesizer and gameplay pause |
| **F3** | Performance Monitor | Toggles lightweight developer performance HUD (FPS, delta, object counts) |
| **Enter / Space** | Start Game | Dismisses title screen and initiates mission |

---

## Stage 13: Full Performance Architecture, Lag Elimination & Safety Monitoring Pass

### 1. Root Bottlenecks Identified & Resolved
During our comprehensive project audit, gameplay exhibited micro-stuttering, input delays, and frame drops caused by several compounding per-frame overheads:
- **Excessive HUD Text Re-rendering & Canvas Texture Uploads**: `updateHUD()` in `UISystem.js` ran every frame calling `setText()` on 8+ text elements (`Score`, `Crystals`, `Sector/Stage`, `Health/Lives`, `Power-Up`, `Active Weapon`, `Super Jump`, `Boss HP`). In Phaser 3, each `setText()` invocation measures text metrics, re-allocates an internal 2D canvas buffer, and uploads a fresh WebGL texture to the GPU (`texImage2D`). This generated **480+ WebGL texture uploads per second** and constant garbage collection churn.
- **Invisible Telemetry Overhead**: `GameScene.js` allocated 5 template strings and filtered the active enemies list (`enemies.getChildren().filter(...)`) every frame to feed `updateTelemetry()`, even though telemetry was hidden by default (`setVisible(false)`).
- **Unbounded Projectile Lifespans & Temporary Objects**: Player bullets traveled off-screen for up to 2.4 seconds, persisting in physics and collision trees. Bullets also spawned temporary rectangle streaks, smoke circles, and tweens on random ticks without viewport verification.
- **Full-Screen Sky Gradient Canvas Rasterization**: In Sector 5 (Zenith Ruins), `zenithSkyCanvas.clear()` and `fillGradientStyle()` redrew an 800x450 canvas gradient every single frame at 60 Hz during a 60-second day/night cycle.
- **Unconstrained Distance Math (Magnet Core Perk)**: The magnet perk ran Euclidean `Distance.Between` (`Math.sqrt`) and trigonometric angle calculations on every crystal in the entire world without broad-phase axis filtering.
- **Off-Screen Enemy Shield Graphics**: `ShieldedEnemy` and `Boss` redrew vector arc shield graphics each frame even when offscreen.
- **Accumulating Event Listeners on Scene Restart**: Custom scene events (`HEALTH_CHANGED`, `LEVEL_COMPLETE`, etc.) on `GameScene.events` were not unbound on scene `shutdown`, causing listeners to multiply after level restarts.

### 2. Comprehensive Optimizations Implemented
- **HUD Dirty-Flag State Caching (`UISystem.js`)**:
  - Implemented internal state cache `_hudCache` tracking `score`, `crystals`, `totalCrystals`, `secTag`, `hp`, `maxHp`, `lives`, `powerUpText`, `weapon`, `superJumpText`, `comboVal`, `checkpoint`, and `bossHp`.
  - `updateHUD()` performs fast primitive equality checks and only calls `setText()` or updates fills when underlying gameplay metrics actually change. When idling or running normally, HUD text re-renders drop from **480/sec to 0/sec**.
  - `updateTelemetry()` verifies `this.telemetryText.visible` before executing string formatting or canvas updates.
- **Main Game Loop & Magnet Spatial Filtering (`GameScene.js`)**:
  - Added broad-phase axis checks (`Math.abs(dx) > magnetRadius || Math.abs(dy) > magnetRadius`) and squared distance tests (`distSq < magnetRadiusSq`) to skip square roots and trigonometry on distant collectibles.
  - Guarded enemy updates to skip inactive and `DEFEATED` enemy processing.
  - Guarded telemetry string allocations to execute strictly when telemetry is visible.
- **Strict Boundary Culling & VFX Throttling (`PlayerBullet.js`, `Bullet.js`)**:
  - Added horizontal (`-60` to `worldWidth + 60`) and vertical boundary culling in `preUpdate()` that immediately terminates out-of-bounds player and enemy projectiles.
  - Viewport-culled laser tracer and smoke wake generation (`cam.worldView.contains`) and throttled creation to a 65ms minimum interval.
  - Off-screen projectile explosions bypass spark and burst particle allocations.
- **Dynamic Background Sky Canvas Optimization (`ParallaxBackgroundSystem.js`)**:
  - Dirty-flag cached `_lastTopColor` and `_lastBotColor` in `updateZenithSkyCycle()`. Gradient rasterization only occurs when color values change, eliminating redundant full-screen canvas redraws.
- **Enemy & Boss Shield Graphics Optimization (`ShieldedEnemy.js`, `Boss.js`)**:
  - Viewport-culled `ShieldedEnemy` shield arc rendering.
  - Pre-rendered `Boss` forcefield shield at origin and updated position/visibility via `setPosition()`, eliminating repetitive path recreation during boss fights.
- **Clean Scene Shutdown & Resource Disposal**:
  - Cleaned up custom event listeners on `this.events.off()` upon `shutdown`.
  - Stopped active tweens, destroyed parallax layers, and reset Web Audio nodes upon scene restarts.

### 3. Developer Performance Monitoring System (`PerformanceMonitor.js`)
- Added a lightweight diagnostic tool toggled via `[F3]`, `window.togglePerfMonitor()`, or `?perf=1` URL parameter.
- Tracks:
  - Rolling FPS (frames per second)
  - Frame Delta Time (ms)
  - Active Foes (Enemies) count
  - Active Projectiles count
  - Total Display Objects count
- Throttled to sample and refresh 4 times per second (250ms interval) to ensure zero monitoring overhead.
- Completely hidden by default so regular players experience clean, immersive visuals.

### 4. Verification & Testing
- Automated performance test suite `validate_performance.ps1` covering 26 distinct performance checks.
- Full regression suite `run_all_tests.ps1` passing across all 19 test suites and 435+ assertions.
- Verified stable 60 FPS across all 6 sectors, intense combat firefights, and the 3000 HP Final Boss encounter.
