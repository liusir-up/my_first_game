import { basePlayerStats } from '../config/playerConfig';
import type { CharacterConfig } from '../config/characterConfig';
import type { CharacterId, PlayerStats, Vector2, WeaponType } from '../utils/types';
import { clamp, normalize } from '../utils/math';
import { worldBounds } from '../config/gameBalance';
import type { SaveData } from '../utils/types';

export class Player {
  readonly characterId: CharacterId;
  position: Vector2 = { x: 0, y: 0 };
  velocity: Vector2 = { x: 0, y: 0 };
  radius = 18;
  stats: PlayerStats;
  weapons: Map<WeaponType, number> = new Map([['magicMissile', 1]]);
  invulnerableTimer = 0;

  constructor(save: SaveData, character?: CharacterConfig) {
    this.characterId = character?.id ?? save.selectedCharacterId;
    const meta = save.meta;
    const maxHpBonus = meta.maxHp * 12;
    const attackBonus = 1 + meta.attackPower * 0.06;
    const speedBonus = 1 + meta.moveSpeed * 0.035;
    const expBonus = 1 + meta.expGain * 0.05;
    const goldBonus = 1 + meta.goldGain * 0.06;

    const initialStats = {
      ...basePlayerStats,
      ...(character?.statOverrides ?? {}),
    };

    this.stats = {
      ...initialStats,
      maxHp: basePlayerStats.maxHp + maxHpBonus,
      hp: basePlayerStats.maxHp + maxHpBonus,
      attackPower: initialStats.attackPower * attackBonus,
      moveSpeed: initialStats.moveSpeed * speedBonus,
      expMultiplier: initialStats.expMultiplier * expBonus,
      goldMultiplier: initialStats.goldMultiplier * goldBonus,
    };
    this.stats.maxHp = initialStats.maxHp + maxHpBonus;
    this.stats.hp = initialStats.maxHp + maxHpBonus;
    this.weapons = new Map((character?.initialWeapons ?? ['magicMissile']).map((type) => [type, 1]));
  }

  update(delta: number, moveDirection: Vector2): void {
    const direction = normalize(moveDirection);
    this.velocity.x = direction.x * this.stats.moveSpeed;
    this.velocity.y = direction.y * this.stats.moveSpeed;
    this.position.x = clamp(this.position.x + this.velocity.x * delta, worldBounds.minX, worldBounds.maxX);
    this.position.y = clamp(this.position.y + this.velocity.y * delta, worldBounds.minY, worldBounds.maxY);
    this.invulnerableTimer = Math.max(0, this.invulnerableTimer - delta);
  }

  takeDamage(amount: number): boolean {
    if (!this.stats.alive || this.invulnerableTimer > 0) {
      return false;
    }

    this.stats.hp = Math.max(0, this.stats.hp - amount);
    this.invulnerableTimer = 0.45;
    if (this.stats.hp <= 0) {
      this.stats.alive = false;
    }
    return true;
  }

  heal(amount: number): void {
    this.stats.hp = Math.min(this.stats.maxHp, this.stats.hp + amount);
  }

  addWeapon(type: WeaponType): void {
    const current = this.weapons.get(type) ?? 0;
    this.weapons.set(type, current + 1);
  }
}
