import { metaUpgradeConfigs } from '../config/gameBalance';
import type { MetaUpgradeId, SaveData } from '../utils/types';

export class MetaProgressionSystem {
  getCost(id: MetaUpgradeId, save: SaveData): number {
    const config = metaUpgradeConfigs.find((item) => item.id === id);
    if (!config) {
      throw new Error(`Unknown meta upgrade: ${id}`);
    }
    const level = save.meta[id] ?? 0;
    return Math.floor(config.baseCost * Math.pow(1.55, level));
  }

  canBuy(id: MetaUpgradeId, save: SaveData): boolean {
    const config = metaUpgradeConfigs.find((item) => item.id === id);
    if (!config) {
      return false;
    }
    return save.meta[id] < config.maxLevel && save.totalGold >= this.getCost(id, save);
  }

  buy(id: MetaUpgradeId, save: SaveData): boolean {
    if (!this.canBuy(id, save)) {
      return false;
    }
    const cost = this.getCost(id, save);
    save.totalGold -= cost;
    save.meta[id] += 1;
    return true;
  }
}
