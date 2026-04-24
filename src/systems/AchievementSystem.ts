import { achievementConfigs } from '../config/achievementConfig';
import type { EventBus } from '../game/EventBus';
import type { Player } from '../entities/Player';
import type { RunStats, SaveData } from '../utils/types';

export class AchievementSystem {
  constructor(private readonly eventBus?: EventBus) {}

  evaluate(save: SaveData, run: RunStats, player?: Player, bossDefeated = false): string[] {
    const unlocked: string[] = [];
    const unlock = (id: string): void => {
      if (save.achievements.includes(id)) {
        return;
      }
      const config = achievementConfigs.find((item) => item.id === id);
      if (!config) {
        return;
      }
      save.achievements.push(id);
      save.totalGold += config.rewardGold;
      unlocked.push(id);
      this.eventBus?.emit('achievementUnlocked', {
        id,
        name: config.name,
        rewardGold: config.rewardGold,
      });
    };

    if (run.elapsed >= 180) unlock('survive-3-minutes');
    if (run.kills >= 100) unlock('kill-100');
    if (bossDefeated) unlock('first-boss');
    if (run.levelReached >= 10 || (player && player.stats.level >= 10)) unlock('reach-level-10');
    if (run.goldEarned >= 500) unlock('gold-500');
    return unlocked;
  }
}
