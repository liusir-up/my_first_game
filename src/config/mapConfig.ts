import type { EnemyType, MapId } from '../utils/types';

export interface MapConfig {
  id: MapId;
  name: string;
  description: string;
  backgroundA: string;
  backgroundB: string;
  enemyPool: EnemyType[];
  spawnRateMultiplier: number;
  enemyHpMultiplier: number;
  enemySpeedMultiplier: number;
  bossHpMultiplier: number;
  maxEnemyMultiplier: number;
}

export const mapConfigs: MapConfig[] = [
  {
    id: 'forest',
    name: '近地轨道带',
    description: '侦察无人机更多，敌群刷新更快，适合快速收集数据芯片。',
    backgroundA: '#02111f',
    backgroundB: '#07314a',
    enemyPool: ['grunt', 'grunt', 'runner', 'tank'],
    spawnRateMultiplier: 1.18,
    enemyHpMultiplier: 0.95,
    enemySpeedMultiplier: 1.04,
    bossHpMultiplier: 1,
    maxEnemyMultiplier: 1.12,
  },
  {
    id: 'wasteland',
    name: '离子废墟区',
    description: '敌舰装甲更厚，泰坦母舰更危险，但合金币收益更高。',
    backgroundA: '#14091f',
    backgroundB: '#3a1f0c',
    enemyPool: ['grunt', 'runner', 'tank', 'tank'],
    spawnRateMultiplier: 0.92,
    enemyHpMultiplier: 1.22,
    enemySpeedMultiplier: 0.98,
    bossHpMultiplier: 1.35,
    maxEnemyMultiplier: 0.95,
  },
];
