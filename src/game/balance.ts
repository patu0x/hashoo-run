/** Runner tuning in logical pixels and seconds unless a unit is in the name. */
export const BALANCE = Object.freeze({
  width: 480, height: 270, playerX: 100,
  moveSpeed: 142, duckSpeed: 62, gravity: 600, jumpVelocity: -265,
  fixedStep: 1 / 60, coyoteMs: 80, jumpBufferMs: 100,
  maxHealth: 100, healHealth: 20, healDropChance: 0.18, fallDamage: 35, invulnerableMs: 720, castCooldownMs: 350,
  castDamage: 26, ultimateDamage: 64, ultimateCost: 100, ultimateMs: 1000,
  maxEnergy: 100, normalKillEnergy: 0, eliteKillEnergy: 0, crystalEnergy: 25, castCost: 25,
  drops: Object.freeze({ normal: 3, elite: 8, boss: 25 }),
  comboWindowMs: 3000, bossDistance: 1000,
  groundY: 214, metresPerPixel: 0.1, fallLimit: 294,
  meleeReach: 64, meleeHeight: 27, meleeDamage: 18, meleeWindup: 0.18, meleeDuration: 0.36, meleeEnergy: 4,
  shotLifetime: 0.95, killsPerCrystal: 2,
  dropSpacing: 19, dropFallSeconds: 0.22,
  hitbox: { halfWidth: 12, standing: 34, crouching: 18 },
  projectileSpeed: 370, projectileRadius: 4, pickupRadius: 8, ultimateReach: 313,
  shockwaveSpeed: 210, enemyShotSpeed: 225, enemyShotLifetime: 1.9,
  guardian: {
    hp: 280, groundDamage: 26, crystalDamage: 22, punchDamage: 32, rockDamage: 28,
    windup: 0.86, recovery: 1.72, entryDelay: 0.76, armor: 0.25,
    punchReach: 108, rockRadius: 13, rockSpeed: 247, rockGravity: 610,
    forge: { recovery: 2.3, burstWindup: 1.28, columnSpacing: 60 },
  },
  enemies: {
    mushroom: { halfWidth: 12, height: 27, speed: 37, baseline: 42, hp: 18, damage: 12, windup: 0.42, reach: 44 },
    slime: { halfWidth: 12, height: 19, speed: 55, baseline: 42, hp: 26, damage: 17, windup: 0.48, reach: 69 },
    'void-eye': { halfWidth: 15, height: 16, speed: 46, baseline: 0, hp: 36, damage: 16, windup: 0.58, reach: 146 },
  },
});
