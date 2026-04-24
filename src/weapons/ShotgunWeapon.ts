import { weaponConfigs } from '../config/weaponConfig';
import { Projectile } from '../entities/Projectile';
import { distanceSq, normalize } from '../utils/math';
import { BaseWeapon, type WeaponContext } from './Weapon';

export class ShotgunWeapon extends BaseWeapon {
  constructor(level: number) {
    super('shotgun', weaponConfigs.shotgun, level);
  }

  attack(context: WeaponContext): void {
    if (context.enemies.length === 0) {
      return;
    }
    const target = [...context.enemies].sort(
      (a, b) => distanceSq(context.player.position, a.position) - distanceSq(context.player.position, b.position),
    )[0];
    const base = Math.atan2(target.position.y - context.player.position.y, target.position.x - context.player.position.x);
    const pelletCount = 4 + this.level;
    const spread = (Math.PI / 7) + this.level * 0.035;
    for (let i = 0; i < pelletCount; i += 1) {
      const t = pelletCount === 1 ? 0.5 : i / (pelletCount - 1);
      const angle = base - spread / 2 + spread * t;
      const direction = normalize({ x: Math.cos(angle), y: Math.sin(angle) });
      context.projectiles.push(
        new Projectile(
          { ...context.player.position },
          { x: direction.x * 560, y: direction.y * 560 },
          context.player.stats.attackPower * this.config.damageMultiplier * (1 + this.level * 0.09),
          '#fef08a',
          5,
        ),
      );
    }
  }
}
