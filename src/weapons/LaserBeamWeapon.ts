import { weaponConfigs } from '../config/weaponConfig';
import { distancePointToSegmentSq, distanceSq, normalize } from '../utils/math';
import { BaseWeapon, type WeaponContext } from './Weapon';

let laserId = 0;

export class LaserBeamWeapon extends BaseWeapon {
  constructor(level: number) {
    super('laserBeam', weaponConfigs.laserBeam, level);
  }

  update(delta: number, context: WeaponContext): void {
    super.update(delta, context);
    for (const beam of context.laserBeams) {
      beam.life -= delta;
      for (const enemy of context.enemies) {
        const hitRadius = beam.width + enemy.radius;
        if (distancePointToSegmentSq(enemy.position, beam.start, beam.end) <= hitRadius * hitRadius) {
          enemy.takeDamage(beam.damagePerSecond * delta);
        }
      }
    }
  }

  attack(context: WeaponContext): void {
    if (context.enemies.length === 0) {
      return;
    }
    const target = [...context.enemies].sort(
      (a, b) => distanceSq(context.player.position, a.position) - distanceSq(context.player.position, b.position),
    )[0];
    const direction = normalize({
      x: target.position.x - context.player.position.x,
      y: target.position.y - context.player.position.y,
    });
    const duration = 0.85 + this.level * 0.12;
    context.laserBeams.push({
      id: laserId++,
      start: { ...context.player.position },
      end: {
        x: context.player.position.x + direction.x * (this.config.range + this.level * 35),
        y: context.player.position.y + direction.y * (this.config.range + this.level * 35),
      },
      width: 11 + this.level * 2,
      damagePerSecond: context.player.stats.attackPower * this.config.damageMultiplier * (2.2 + this.level * 0.25),
      life: duration,
      maxLife: duration,
    });
  }
}
