import type { PlayerStats } from '../utils/types';

export const basePlayerStats: PlayerStats = {
  hp: 120,
  maxHp: 120,
  moveSpeed: 230,
  attackPower: 18,
  attackSpeed: 1,
  level: 1,
  exp: 0,
  expToNextLevel: 20,
  gold: 0,
  alive: true,
  projectileCount: 1,
  expMultiplier: 1,
  goldMultiplier: 1,
};
