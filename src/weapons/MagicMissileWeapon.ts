import { weaponConfigs } from '../config/weaponConfig';
import { Projectile } from '../entities/Projectile';
import { distanceSq, normalize } from '../utils/math';
import { BaseWeapon, type WeaponContext } from './Weapon';

export class MagicMissileWeapon extends BaseWeapon {
  constructor(level: number) {
    super('magicMissile', weaponConfigs.magicMissile, level);
  }

  attack(context: WeaponContext): void {
    if (context.enemies.length === 0) {
      return;
    }
    const count = context.player.stats.projectileCount + Math.floor((this.level - 1) / 2);
    const targets = [...context.enemies]
      .sort((a, b) => distanceSq(context.player.position, a.position) - distanceSq(context.player.position, b.position))
      .slice(0, count);

    targets.forEach((target, index) => {
      const direction = normalize({
        x: target.position.x - context.player.position.x + (index - targets.length / 2) * 12,
        y: target.position.y - context.player.position.y,
      });
      context.projectiles.push(
        new Projectile(
          { ...context.player.position },
          { x: direction.x * (620 + this.level * 20), y: direction.y * (620 + this.level * 20) },
          context.player.stats.attackPower * this.config.damageMultiplier * (1 + this.level * 0.12),
          '#70e8ff',
        ),
      );
    });
  }
}
