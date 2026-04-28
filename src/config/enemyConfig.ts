import type { EnemyType } from '../utils/types';

export interface EnemyConfig {
  type: EnemyType;
  name: string;
  maxHp: number;
  moveSpeed: number;
  damage: number;
  radius: number;
  exp: number;
  goldChance: number;
  goldMin: number;
  goldMax: number;
  color: string;
}

export const enemyConfigs: Record<EnemyType, EnemyConfig> = {
  grunt: {
    type: 'grunt',
    name: '侦察无人机',
    maxHp: 32,
    moveSpeed: 92,
    damage: 10,
    radius: 16,
    exp: 6,
    goldChance: 0.25,
    goldMin: 1,
    goldMax: 3,
    color: '#38bdf8',
  },
  runner: {
    type: 'runner',
    name: '高速追猎机',
    maxHp: 24,
    moveSpeed: 145,
    damage: 7,
    radius: 13,
    exp: 7,
    goldChance: 0.2,
    goldMin: 1,
    goldMax: 2,
    color: '#22c55e',
  },
  tank: {
    type: 'tank',
    name: '重甲炮艇',
    maxHp: 90,
    moveSpeed: 62,
    damage: 18,
    radius: 22,
    exp: 16,
    goldChance: 0.45,
    goldMin: 2,
    goldMax: 6,
    color: '#f59e0b',
  },
  boss: {
    type: 'boss',
    name: '泰坦母舰',
    maxHp: 520,
    moveSpeed: 72,
    damage: 24,
    radius: 38,
    exp: 90,
    goldChance: 1,
    goldMin: 18,
    goldMax: 32,
    color: '#a855f7',
  },
};
