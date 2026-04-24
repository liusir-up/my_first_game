import { enemyConfigs, type EnemyConfig } from '../config/enemyConfig';
import type { EnemyType } from '../utils/types';

const registry = new Map<EnemyType, EnemyConfig>();

export const registerEnemy = (config: EnemyConfig): void => {
  registry.set(config.type, config);
};

export const registerDefaultEnemies = (): void => {
  Object.values(enemyConfigs).forEach(registerEnemy);
};

export const getEnemyConfig = (type: EnemyType): EnemyConfig => {
  const config = registry.get(type);
  if (!config) {
    throw new Error(`Enemy is not registered: ${type}`);
  }
  return config;
};

export const getAllEnemyConfigs = (): EnemyConfig[] => Array.from(registry.values());
