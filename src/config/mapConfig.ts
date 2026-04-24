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
    name: '荧光森林',
    description: '普通敌人更多，生成速度更快，适合快速升级。',
    backgroundA: '#04150f',
    backgroundB: '#102c22',
    enemyPool: ['grunt', 'grunt', 'runner', 'tank'],
    spawnRateMultiplier: 1.18,
    enemyHpMultiplier: 0.95,
    enemySpeedMultiplier: 1.04,
    bossHpMultiplier: 1,
    maxEnemyMultiplier: 1.12,
  },
  {
    id: 'wasteland',
    name: '霓虹废土',
    description: '敌人更耐打，Boss 更强，金币收益更高。',
    backgroundA: '#180b12',
    backgroundB: '#2d1a10',
    enemyPool: ['grunt', 'runner', 'tank', 'tank'],
    spawnRateMultiplier: 0.92,
    enemyHpMultiplier: 1.22,
    enemySpeedMultiplier: 0.98,
    bossHpMultiplier: 1.35,
    maxEnemyMultiplier: 0.95,
  },
];
