import { weaponConfigs } from '../config/weaponConfig';
import { distanceSq } from '../utils/math';
import { BaseWeapon, type WeaponContext } from './Weapon';

let novaId = 0;

export class NovaWeapon extends BaseWeapon {
  constructor(level: number) {
    super('nova', weaponConfigs.nova, level);
  }

  update(delta: number, context: WeaponContext): void {
    super.update(delta, context);
    for (const wave of context.novaWaves) {
      wave.life -= delta;
      const progress = 1 - Math.max(0, wave.life / wave.maxLife);
      wave.radius = wave.maxRadius * progress;
      for (const enemy of context.enemies) {
        if (wave.hitEnemyIds.has(enemy.id)) {
          continue;
        }
        const radius = wave.radius + enemy.radius;
        if (distanceSq(wave.position, enemy.position) <= radius * radius) {
          enemy.takeDamage(wave.damage);
          wave.hitEnemyIds.add(enemy.id);
          context.spawnParticleBurst(enemy.position, '#d8b4fe', 7);
        }
      }
    }
  }

  attack(context: WeaponContext): void {
    context.novaWaves.push({
      id: novaId++,
      position: { ...context.player.position },
      radius: 0,
      maxRadius: this.config.range + this.level * 34,
      damage: context.player.stats.attackPower * this.config.damageMultiplier * (1 + this.level * 0.18),
      life: 0.55,
      maxLife: 0.55,
      hitEnemyIds: new Set<number>(),
    });
    context.spawnParticleBurst(context.player.position, '#d8b4fe', 18);
  }
}
