import { progressionBalance } from '../config/gameBalance';
import { ExpOrb } from '../entities/ExpOrb';
import type { Enemy } from '../entities/Enemy';
import type { Player } from '../entities/Player';
import { circlesOverlap, distanceSq } from '../utils/math';

export class CollisionSystem {
  updatePlayerEnemyContacts(player: Player, enemies: Enemy[]): boolean {
    let damaged = false;
    for (const enemy of enemies) {
      if (enemy.contactCooldown > 0) {
        continue;
      }
      if (circlesOverlap(player, enemy)) {
        damaged = player.takeDamage(enemy.damage) || damaged;
        enemy.contactCooldown = 0.65;
      }
      if (enemy.pulseLife > 0 && enemy.contactCooldown <= 0) {
        const pulseBody = { position: enemy.position, radius: enemy.pulseRadius };
        if (circlesOverlap(player, pulseBody)) {
          damaged = player.takeDamage(enemy.pulseDamage) || damaged;
          enemy.contactCooldown = 0.8;
        }
      }
    }
    return damaged;
  }

  updateOrbPickup(delta: number, player: Player, orbs: ExpOrb[]): number {
    let exp = 0;
    const pickupRadiusSq = progressionBalance.pickupRadius * progressionBalance.pickupRadius;
    for (const orb of orbs) {
      orb.update(delta, player.position);
      if (distanceSq(orb.position, player.position) <= pickupRadiusSq) {
        orb.collected = true;
        exp += orb.value;
      }
    }
    return exp;
  }
}
