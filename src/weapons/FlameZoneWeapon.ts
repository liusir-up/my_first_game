import { weaponConfigs } from '../config/weaponConfig';
import { FlameZone } from '../entities/FlameZone';
import { distanceSq } from '../utils/math';
import { randomRange } from '../utils/random';
import { BaseWeapon, type WeaponContext } from './Weapon';

export class FlameZoneWeapon extends BaseWeapon {
  constructor(level: number) {
    super('flameZone', weaponConfigs.flameZone, level);
  }

  update(delta: number, context: WeaponContext): void {
    super.update(delta, context);
    for (const zone of context.flameZones) {
      zone.update(delta);
      for (const enemy of context.enemies) {
        const radius = zone.radius + enemy.radius;
        if (distanceSq(zone.position, enemy.position) <= radius * radius) {
          enemy.takeDamage(zone.damagePerSecond * delta);
        }
      }
    }
  }

  attack(context: WeaponContext): void {
    const angle = randomRange(0, Math.PI * 2);
    const dist = randomRange(50, this.config.range);
    context.flameZones.push(
      new FlameZone(
        {
          x: context.player.position.x + Math.cos(angle) * dist,
          y: context.player.position.y + Math.sin(angle) * dist,
        },
        58 + this.level * 10,
        context.player.stats.attackPower * this.config.damageMultiplier * (1 + this.level * 0.18),
        3.1 + this.level * 0.35,
      ),
    );
  }
}
