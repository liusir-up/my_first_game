import type { AchievementConfig } from '../utils/types';

export const achievementConfigs: AchievementConfig[] = [
  {
    id: 'survive-3-minutes',
    name: '稳住航线',
    description: '单局坚持作战 3 分钟。',
    rewardGold: 80,
  },
  {
    id: 'kill-100',
    name: '清空空域',
    description: '单局击坠 100 架敌机。',
    rewardGold: 120,
  },
  {
    id: 'first-boss',
    name: '母舰猎手',
    description: '首次击毁泰坦母舰。',
    rewardGold: 180,
  },
  {
    id: 'reach-level-10',
    name: '系统觉醒',
    description: '单局战机系统升到 10 级。',
    rewardGold: 140,
  },
  {
    id: 'gold-500',
    name: '合金回收者',
    description: '单局回收 500 合金币。',
    rewardGold: 160,
  },
];
