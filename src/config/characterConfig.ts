import type { CharacterId, PlayerStats, WeaponType } from '../utils/types';

export interface CharacterConfig {
  id: CharacterId;
  name: string;
  description: string;
  passive: string;
  unlockCost: number;
  initialWeapons: WeaponType[];
  statOverrides: Partial<PlayerStats>;
}

export const characterConfigs: CharacterConfig[] = [
  {
    id: 'warrior',
    name: '突击战机',
    description: '装甲厚、火力高，推进较慢，适合正面突破无人机群。',
    passive: '重装机体：初始装甲上限和火控强度更高。',
    unlockCost: 0,
    initialWeapons: ['magicMissile', 'nova'],
    statOverrides: {
      maxHp: 170,
      hp: 170,
      attackPower: 24,
      moveSpeed: 190,
      attackSpeed: 0.92,
    },
  },
  {
    id: 'ranger',
    name: '疾风截击机',
    description: '射速快、机动快，但装甲较薄，适合高速穿插和牵制。',
    passive: '超频推进：射击频率和移动速度更高。',
    unlockCost: 120,
    initialWeapons: ['magicMissile', 'shotgun'],
    statOverrides: {
      maxHp: 95,
      hp: 95,
      moveSpeed: 275,
      attackSpeed: 1.28,
    },
  },
  {
    id: 'mage',
    name: '奥术科技舰',
    description: '范围压制更强，初始搭载电磁雷区，火控节奏较慢。',
    passive: '数据共振：数据芯片获取提升，并初始拥有范围模块。',
    unlockCost: 180,
    initialWeapons: ['magicMissile', 'flameZone'],
    statOverrides: {
      maxHp: 110,
      hp: 110,
      attackPower: 20,
      attackSpeed: 0.82,
      expMultiplier: 1.15,
    },
  },
];
