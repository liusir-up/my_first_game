import type { AchievementConfig } from '../utils/types';

export const achievementConfigs: AchievementConfig[] = [
  {
    id: 'survive-3-minutes',
    name: '站稳脚跟',
    description: '单局存活 3 分钟。',
    rewardGold: 80,
  },
  {
    id: 'kill-100',
    name: '清场专家',
    description: '单局击杀 100 个敌人。',
    rewardGold: 120,
  },
  {
    id: 'first-boss',
    name: '首领猎手',
    description: '首次击败 Boss。',
    rewardGold: 180,
  },
  {
    id: 'reach-level-10',
    name: '能量觉醒',
    description: '单局升到 10 级。',
    rewardGold: 140,
  },
  {
    id: 'gold-500',
    name: '淘金者',
    description: '单局获得 500 金币。',
    rewardGold: 160,
  },
];
