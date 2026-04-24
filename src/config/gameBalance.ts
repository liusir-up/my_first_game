import type { MetaUpgradeConfig } from '../utils/types';

export const worldBounds = {
  minX: -2400,
  maxX: 2400,
  minY: -2400,
  maxY: 2400,
};

export const spawnBalance = {
  baseInterval: 1.15,
  minInterval: 0.22,
  spawnDistance: 720,
  maxEnemiesBase: 45,
  maxEnemiesPerMinute: 18,
  bossInterval: 60,
};

export const difficultyBalance = {
  enemyHpPerMinute: 0.18,
  enemySpeedPerMinute: 0.04,
  spawnBatchPerMinute: 1,
};

export const progressionBalance = {
  expGrowth: 1.28,
  pickupRadius: 42,
  magnetRadius: 130,
  orbSpeed: 360,
};

export const metaUpgradeConfigs: MetaUpgradeConfig[] = [
  {
    id: 'maxHp',
    name: '强化核心',
    description: '提升初始最大生命值。',
    baseCost: 45,
    maxLevel: 10,
  },
  {
    id: 'attackPower',
    name: '武器校准',
    description: '提升初始攻击力。',
    baseCost: 55,
    maxLevel: 10,
  },
  {
    id: 'moveSpeed',
    name: '动能战靴',
    description: '提升初始移动速度。',
    baseCost: 50,
    maxLevel: 8,
  },
  {
    id: 'expGain',
    name: '数据采集器',
    description: '提升初始经验获取倍率。',
    baseCost: 60,
    maxLevel: 8,
  },
  {
    id: 'goldGain',
    name: '金币增幅器',
    description: '提升每局金币获取倍率。',
    baseCost: 65,
    maxLevel: 8,
  },
];
