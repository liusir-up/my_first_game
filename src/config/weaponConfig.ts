import type { WeaponType } from '../utils/types';

export interface WeaponConfig {
  type: WeaponType;
  name: string;
  icon: string;
  cooldown: number;
  damageMultiplier: number;
  range: number;
  maxLevel: number;
  unlockUpgradeId?: string;
}

export const weaponConfigs: Record<WeaponType, WeaponConfig> = {
  magicMissile: {
    type: 'magicMissile',
    name: '脉冲导弹',
    icon: '◆',
    cooldown: 0.85,
    damageMultiplier: 1,
    range: 620,
    maxLevel: 5,
  },
  orbitShield: {
    type: 'orbitShield',
    name: '环绕护卫机',
    icon: '⟳',
    cooldown: 0.25,
    damageMultiplier: 0.65,
    range: 82,
    maxLevel: 5,
    unlockUpgradeId: 'unlockOrbitShield',
  },
  flameZone: {
    type: 'flameZone',
    name: '电磁雷区',
    icon: '◉',
    cooldown: 3.4,
    damageMultiplier: 0.35,
    range: 190,
    maxLevel: 5,
    unlockUpgradeId: 'unlockFlameZone',
  },
  shotgun: {
    type: 'shotgun',
    name: '扇形弹幕',
    icon: '≋',
    cooldown: 1.35,
    damageMultiplier: 0.62,
    range: 520,
    maxLevel: 5,
    unlockUpgradeId: 'unlockShotgun',
  },
  laserBeam: {
    type: 'laserBeam',
    name: '聚能激光',
    icon: '━',
    cooldown: 3.8,
    damageMultiplier: 0.48,
    range: 620,
    maxLevel: 5,
    unlockUpgradeId: 'unlockLaserBeam',
  },
  nova: {
    type: 'nova',
    name: '过载震爆',
    icon: '◇',
    cooldown: 5.2,
    damageMultiplier: 1.15,
    range: 260,
    maxLevel: 5,
    unlockUpgradeId: 'unlockNova',
  },
};
