import ionRuinsBackground from './backgrounds/ion-ruins.png';
import orbitZoneBackground from './backgrounds/orbit-zone.png';
import alloyCoin from './pickups/alloy-coin.png';
import dataChip from './pickups/data-chip.png';
import chargedLaser from './icons/charged-laser.png';
import electroZone from './icons/electro-zone.png';
import orbitGuard from './icons/orbit-guard.png';
import overloadShockwave from './icons/overload-shockwave.png';
import pulseMissile from './icons/pulse-missile.png';
import spreadBarrage from './icons/spread-barrage.png';
import techPanelFrame from './ui/tech-panel-frame.png';
import titleDecoration from './ui/title-decoration.png';
import bossTitanMothership from './ships/boss-titan-mothership.png';
import enemyGunship from './ships/enemy-gunship.png';
import enemyHunter from './ships/enemy-hunter.png';
import enemyScoutDrone from './ships/enemy-scout-drone.png';
import playerArcaneTech from './ships/player-arcane-tech.png';
import playerAssault from './ships/player-assault.png';
import playerInterceptor from './ships/player-interceptor.png';
import type { CharacterId, EnemyType, MapId, WeaponType } from '../utils/types';

export const backgroundAssets: Record<MapId, string> = {
  forest: orbitZoneBackground,
  wasteland: ionRuinsBackground,
};

export const weaponIconAssets: Record<WeaponType, string> = {
  magicMissile: pulseMissile,
  orbitShield: orbitGuard,
  flameZone: electroZone,
  shotgun: spreadBarrage,
  laserBeam: chargedLaser,
  nova: overloadShockwave,
};

export const playerShipAssets: Record<CharacterId, string> = {
  warrior: playerAssault,
  ranger: playerInterceptor,
  mage: playerArcaneTech,
};

export const enemyShipAssets: Record<EnemyType, string> = {
  grunt: enemyScoutDrone,
  runner: enemyHunter,
  tank: enemyGunship,
  boss: bossTitanMothership,
};

export const pickupAssets = {
  dataChip,
  alloyCoin,
} as const;

export const uiAssets = {
  techPanelFrame,
  titleDecoration,
} as const;
