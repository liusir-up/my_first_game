import type { WeaponFactory, Weapon } from './Weapon';
import type { WeaponType } from '../utils/types';

const registry = new Map<WeaponType, WeaponFactory>();

export const registerWeapon = (type: WeaponType, factory: WeaponFactory): void => {
  registry.set(type, factory);
};

export const createWeapon = (type: WeaponType, level: number): Weapon => {
  const factory = registry.get(type);
  if (!factory) {
    throw new Error(`Weapon is not registered: ${type}`);
  }
  return factory(level);
};

export const getRegisteredWeaponTypes = (): WeaponType[] => Array.from(registry.keys());
