import { FlameZoneWeapon } from './FlameZoneWeapon';
import { LaserBeamWeapon } from './LaserBeamWeapon';
import { MagicMissileWeapon } from './MagicMissileWeapon';
import { NovaWeapon } from './NovaWeapon';
import { OrbitShieldWeapon } from './OrbitShieldWeapon';
import { ShotgunWeapon } from './ShotgunWeapon';
import { registerWeapon } from './WeaponRegistry';

export const registerDefaultWeapons = (): void => {
  registerWeapon('magicMissile', (level) => new MagicMissileWeapon(level));
  registerWeapon('orbitShield', (level) => new OrbitShieldWeapon(level));
  registerWeapon('flameZone', (level) => new FlameZoneWeapon(level));
  registerWeapon('shotgun', (level) => new ShotgunWeapon(level));
  registerWeapon('laserBeam', (level) => new LaserBeamWeapon(level));
  registerWeapon('nova', (level) => new NovaWeapon(level));
};
