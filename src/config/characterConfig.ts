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
    name: '战士',
    description: '高血量、高攻击，移动较慢，适合正面抗压。',
    passive: '坚韧：初始最大生命值和攻击力更高。',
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
    name: '游侠',
    description: '攻速快、移动快，但生命值较低。',
    passive: '疾风：攻击速度和移动速度更高。',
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
    name: '法师',
    description: '范围伤害更强，初始带火焰区域，攻速较慢。',
    passive: '奥术亲和：经验获取提升，并初始拥有范围技能。',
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
