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
    name: '装甲核心',
    description: '提升初始装甲上限。',
    baseCost: 45,
    maxLevel: 10,
  },
  {
    id: 'attackPower',
    name: '火控校准',
    description: '提升初始火控强度。',
    baseCost: 55,
    maxLevel: 10,
  },
  {
    id: 'moveSpeed',
    name: '推进阵列',
    description: '提升初始机动速度。',
    baseCost: 50,
    maxLevel: 8,
  },
  {
    id: 'expGain',
    name: '数据采集器',
    description: '提升初始数据芯片获取倍率。',
    baseCost: 60,
    maxLevel: 8,
  },
  {
    id: 'goldGain',
    name: '合金回收舱',
    description: '提升每局合金币回收倍率。',
    baseCost: 65,
    maxLevel: 8,
  },
];
