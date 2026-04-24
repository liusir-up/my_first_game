import { progressionBalance } from '../config/gameBalance';
import type { Player } from '../entities/Player';

export class LevelSystem {
  addExp(player: Player, amount: number): boolean {
    player.stats.exp += amount * player.stats.expMultiplier;
    let leveled = false;

    while (player.stats.exp >= player.stats.expToNextLevel) {
      player.stats.exp -= player.stats.expToNextLevel;
      player.stats.level += 1;
      player.stats.expToNextLevel = Math.floor(player.stats.expToNextLevel * progressionBalance.expGrowth + 8);
      leveled = true;
    }

    return leveled;
  }
}
