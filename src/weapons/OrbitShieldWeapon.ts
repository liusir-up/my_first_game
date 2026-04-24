import { weaponConfigs } from '../config/weaponConfig';
import { distanceSq } from '../utils/math';
import { BaseWeapon, type WeaponContext } from './Weapon';

export class OrbitShieldWeapon extends BaseWeapon {
  angle = 0;
  private readonly hitCooldowns = new Map<number, number>();

  constructor(level: number) {
    super('orbitShield', weaponConfigs.orbitShield, level);
  }

  update(delta: number, context: WeaponContext): void {
    this.angle += delta * (2.4 + this.level * 0.32);
    for (const [id, time] of this.hitCooldowns) {
      const next = time - delta;
      if (next <= 0) {
        this.hitCooldowns.delete(id);
      } else {
        this.hitCooldowns.set(id, next);
      }
    }
    this.attack(context);
  }

  attack(context: WeaponContext): void {
    const damage = context.player.stats.attackPower * this.config.damageMultiplier * (1 + this.level * 0.18);
    for (const shield of this.getShieldPositions(context.player.position)) {
      for (const enemy of context.enemies) {
        if ((this.hitCooldowns.get(enemy.id) ?? 0) > 0) {
          continue;
        }
        const radius = enemy.radius + 17;
        if (distanceSq(shield, enemy.position) <= radius * radius) {
          enemy.takeDamage(damage);
          context.spawnParticleBurst(enemy.position, '#9cfffb', 5);
          this.hitCooldowns.set(enemy.id, this.config.cooldown);
        }
      }
    }
  }

  getShieldPositions(playerPosition: { x: number; y: number }): { x: number; y: number }[] {
    const count = Math.min(2 + this.level, 7);
    return Array.from({ length: count }, (_, index) => {
      const angle = this.angle + (Math.PI * 2 * index) / count;
      return {
        x: playerPosition.x + Math.cos(angle) * this.config.range,
        y: playerPosition.y + Math.sin(angle) * this.config.range,
      };
    });
  }
}
