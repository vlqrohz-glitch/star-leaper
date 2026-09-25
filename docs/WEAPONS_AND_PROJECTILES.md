# Weapon Architecture & Projectile System Documentation
**Project:** Star-Leaper: Orion Odyssey  
**Component:** Firearms, Ballistics & Projectile Physics System  

---

## 1. Overview & Architecture

Star-Leaper features a high-velocity firearms combat system supporting 9 distinct weapon classes. Projectiles are fired using the primary **[E]** key (or secondary **[F]** key) and travel along strictly horizontal trajectories aligned with the player's facing direction.

### Core Weapon Catalog
| Slot | Weapon Identifier | Projectile Visual | Speed (px/s) | Damage | Special Mechanics |
|---|---|---|---|---|---|
| 1 | `REVOLVER` | Gold Tracer Slug (`laser_beam_gold`) | 750 | 15 HP | Rapid single-action ballistics |
| 2 | `PLASMA_BLASTER` | Cyan Plasma Bolt (`laser_beam_cyan`) | 750 | 12 HP | High fire-rate energy discharge |
| 3 | `PHOTON_RIFLE` | Violet Ion Beam (`laser_beam_violet`) | 860 | 28 HP | Long-range precision rifle |
| 4 | `DYNAMITE_LAUNCHER` | Crimson Ordnance (`laser_beam_crimson`) | 680 | 40 HP | 65px Area of Effect (AoE) blast |
| 5 | `SHOTGUN` | Amber Buckshot Trio (`laser_beam_amber`) | 720 | 10 HP/pellet | 3-pellet parallel horizontal spread |
| 6 | `AEGIS_BLASTER` | Cyan Shielded Blast (`laser_beam_cyan`) | 780 | 35 HP | High-durability defensive armament |
| 7 | `CHRONO_WARP` | Violet Tachyon Beam (`laser_beam_violet`) | 820 | 32 HP | Temporal pulse cannon |
| 8 | `HYPER_LASER` | Emerald Beam (`laser_beam_emerald`) | 940 | 50 HP | Supersonic anti-armor laser |
| 9 | `CLUSTER_BOMB` | Crimson Cluster (`laser_beam_crimson`) | 700 | 60 HP | 75px Area of Effect (AoE) blast |

---

## 2. Player Facing Direction (Single Source of Truth)

The `Player` entity maintains an explicit, dedicated facing state:
- `this.facing`: `'right'` or `'left'` (defaults to `'right'`).
- `this.facingDir`: `1` (right) or `-1` (left).

### State Transition Logic
1. **Moving Left** (`A` or Left Arrow):
   - `this.facing = 'left'`
   - `this.facingDir = -1`
   - `this.setFlipX(true)`
2. **Moving Right** (`D` or Right Arrow):
   - `this.facing = 'right'`
   - `this.facingDir = 1`
   - `this.setFlipX(false)`
3. **Stationary / Decelerating**:
   - `this.facing` and `this.facingDir` are **strictly preserved** from the player's last horizontal movement.
   - Shooting while stationary continues firing in the player's current facing direction.
4. **Jumping & Falling**:
   - Mid-air actions do not alter facing unless explicit horizontal directional input is provided.
5. **API Methods**:
   - `player.getFacing()`: Returns `'right'` or `'left'`.
   - `player.getFacingDirection()`: Returns `1` or `-1` (`this.facing === 'left' ? -1 : 1`).

---

## 3. Gun Muzzle Positioning

Projectiles spawn from the gun barrel rather than the center or feet of the player sprite. The offset is mirrored across the horizontal axis when changing facing directions.

### Configurable Constants (`src/entities/Player.js`)
```javascript
static MUZZLE_OFFSET_X = 18; // Horizontal distance from player origin to gun barrel tip
static MUZZLE_OFFSET_Y = -2; // Vertical elevation aligned with gun barrel
```

### Spawn Calculation
```javascript
const dir = this.getFacingDirection(); // 1 for right, -1 for left
const spawnX = this.x + (dir * Player.MUZZLE_OFFSET_X);
const spawnY = this.y + Player.MUZZLE_OFFSET_Y;
```
- **Facing Right**: `spawnX = player.x + 18`, `spawnY = player.y - 2`
- **Facing Left**: `spawnX = player.x - 18`, `spawnY = player.y - 2`

All firing visual effects (ejected brass shell casings, starburst muzzle flashes, and smoke puffs) spawn at these mirrored muzzle coordinates.

---

## 4. Projectile Physics & Horizontal Alignment

### Phaser Arcade Group Initialization
Arcade Physics groups in `GameScene.js` are created with gravity explicitly disabled:
```javascript
this.playerProjectiles = this.physics.add.group({ allowGravity: false });
this.enemyProjectiles = this.physics.add.group({ allowGravity: false });
```

### Ballistic Physics Initialization (`initPhysics`)
To prevent Phaser group defaults (`defaults.setVelocityX: 0`, `defaults.setAllowGravity: true`) from stomping projectile velocity during `group.add(bullet)`, `PlayerBullet` implements `initPhysics(dir)`:
```javascript
initPhysics(dir) {
  if (dir !== undefined) {
    this.dir = dir >= 0 ? 1 : -1;
  }
  this.setFlipX(this.dir < 0);
  if (this.body) {
    this.body.setAllowGravity(false);
    this.body.setGravityY(0);
    this.setVelocity(this.dir * this.speed, 0);
  }
}
```
`initPhysics(dir)` is called both in the `PlayerBullet` constructor and immediately after `this.playerProjectiles.add(bullet)` in `GameScene.spawnPlayerBullet()`.

### Frame-by-Frame Velocity Enforcement (`preUpdate`)
In `preUpdate(time, delta)`:
```javascript
if (this.body) {
  this.body.velocity.y = 0;
  if (Math.abs(this.body.velocity.x) < 10 && this.speed) {
    this.body.velocity.x = this.dir * this.speed;
  }
}
```
This guarantees strictly horizontal travel (`velocityY = 0`) across all physics frames, even when the player is ascending in a jump or descending in a fall.

---

## 5. Visual Orientation vs. Physical Trajectory

Projectile graphics are generated facing right by default. Visual orientation is cleanly decoupled from physics velocity:
- **Facing Right (`dir = 1`)**: `setFlipX(false)` — pointed nose faces right, `velocityX = +speed`.
- **Facing Left (`dir = -1`)**: `setFlipX(true)` — pointed nose faces left, `velocityX = -speed`.

---

## 6. Projectile Lifecycle & Cleanup

1. **Impact Collision**:
   - Colliding with solid platforms (`this.platforms`) triggers `bullet.explode(false)`.
   - Colliding with an enemy (`this.enemies`) or boss (`this.boss`) applies weapon damage, triggers enemy knockback/flinch, and explodes with `bullet.explode(true)`.
2. **Lifespan Expiration**:
   - Each weapon defines `lifespanMs` (1100ms - 1500ms).
   - If no obstacle is hit within the lifespan, `delayedCall` calls `bullet.explode(false)`.
3. **Explosion Cleanup**:
   - Removes active tweens and lifespan timers.
   - Generates directional sparks, smoke puffs, and refraction rings.
   - Calls `this.destroy()` to remove the sprite and its physics body from the world.
