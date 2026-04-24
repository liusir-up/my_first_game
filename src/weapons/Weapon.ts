import type { Enemy } from '../entities/Enemy';
import type { Player } from '../entities/Player';
import type { WeaponConfig } from '../config/weaponConfig';
import type { LaserBeam, NovaWave, Particle, Vector2, WeaponType } from '../utils/types';
import type { Projectile } from '../entities/Projectile';
import type { FlameZone } from '../entities/FlameZone';

export interface WeaponContext {
  player: Player;
  enemies: Enemy[];
  projectiles: Projectile[];
  flameZones: FlameZone[];
  laserBeams: LaserBeam[];
  novaWaves: NovaWave[];
  particles: Particle[];
  spawnParticleBurst(position: Vector2, color: string, count: number): void;
}

export interface Weapon {
  readonly type: WeaponType;
  readonly config: WeaponConfig;
  level: number;
  update(delta: number, context: WeaponContext): void;
  attack(context: WeaponContext): void;
  levelUp(): void;
}

export type WeaponFactory = (level: number) => Weapon;

export abstract class BaseWeapon implements Weapon {
  protected cooldownRemaining = 0;

  constructor(
    readonly type: WeaponType,
    readonly config: WeaponConfig,
    public level: number,
  ) {}

  update(delta: number, context: WeaponContext): void {
    this.cooldownRemaining = Math.max(0, this.cooldownRemaining - delta);
    if (this.cooldownRemaining <= 0) {
      this.attack(context);
      this.cooldownRemaining = this.getCooldown(context.player);
    }
  }

  levelUp(): void {
    this.level = Math.min(this.config.maxLevel, this.level + 1);
  }

  abstract attack(context: WeaponContext): void;

  protected getCooldown(player: Player): number {
    return this.config.cooldown / player.stats.attackSpeed;
  }
}
