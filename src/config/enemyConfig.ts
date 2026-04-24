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
    name: '游荡者',
    maxHp: 32,
    moveSpeed: 92,
    damage: 10,
    radius: 16,
    exp: 6,
    goldChance: 0.25,
    goldMin: 1,
    goldMax: 3,
    color: '#ff4d8d',
  },
  runner: {
    type: 'runner',
    name: '疾行者',
    maxHp: 24,
    moveSpeed: 145,
    damage: 7,
    radius: 13,
    exp: 7,
    goldChance: 0.2,
    goldMin: 1,
    goldMax: 2,
    color: '#39ff88',
  },
  tank: {
    type: 'tank',
    name: '重甲怪',
    maxHp: 90,
    moveSpeed: 62,
    damage: 18,
    radius: 22,
    exp: 16,
    goldChance: 0.45,
    goldMin: 2,
    goldMax: 6,
    color: '#ffb02e',
  },
  boss: {
    type: 'boss',
    name: '竞技场守卫',
    maxHp: 520,
    moveSpeed: 72,
    damage: 24,
    radius: 38,
    exp: 90,
    goldChance: 1,
    goldMin: 18,
    goldMax: 32,
    color: '#b95cff',
  },
};
