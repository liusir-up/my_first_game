export interface Vector2 {
  x: number;
  y: number;
}

export interface CircleBody {
  position: Vector2;
  radius: number;
}

export type Rarity = 'common' | 'rare' | 'epic';

export type EnemyType = 'grunt' | 'runner' | 'tank' | 'boss';
export type CharacterId = 'warrior' | 'ranger' | 'mage';
export type MapId = 'forest' | 'wasteland';

export type WeaponType =
  | 'magicMissile'
  | 'orbitShield'
  | 'flameZone'
  | 'shotgun'
  | 'laserBeam'
  | 'nova';

export type UpgradeId =
  | 'attackPower'
  | 'attackSpeed'
  | 'moveSpeed'
  | 'maxHp'
  | 'projectileCount'
  | 'unlockOrbitShield'
  | 'unlockFlameZone'
  | 'unlockShotgun'
  | 'unlockLaserBeam'
  | 'unlockNova'
  | 'expGain';

export interface UpgradeOption {
  id: UpgradeId;
  name: string;
  description: string;
  rarity: Rarity;
  weight: number;
}

export interface PlayerStats {
  hp: number;
  maxHp: number;
  moveSpeed: number;
  attackPower: number;
  attackSpeed: number;
  level: number;
  exp: number;
  expToNextLevel: number;
  gold: number;
  alive: boolean;
  projectileCount: number;
  expMultiplier: number;
  goldMultiplier: number;
}

export interface RunStats {
  elapsed: number;
  kills: number;
  goldEarned: number;
  levelReached: number;
  maxCombo: number;
}

export interface SaveData {
  totalGold: number;
  meta: Record<MetaUpgradeId, number>;
  discoveredEnemies: EnemyType[];
  unlockedWeapons: WeaponType[];
  unlockedCharacters: CharacterId[];
  selectedCharacterId: CharacterId;
  selectedMapId: MapId;
  achievements: string[];
  settings: GameSettings;
}

export type MetaUpgradeId = 'maxHp' | 'attackPower' | 'moveSpeed' | 'expGain' | 'goldGain';

export interface MetaUpgradeConfig {
  id: MetaUpgradeId;
  name: string;
  description: string;
  baseCost: number;
  maxLevel: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  quality: 'low' | 'high';
  showDamageNumbers: boolean;
  particlesEnabled: boolean;
  lowPerformanceMode: boolean;
}

export interface DamageNumber {
  id: number;
  value: number;
  position: Vector2;
  life: number;
  maxLife: number;
}

export interface Particle {
  id: number;
  position: Vector2;
  velocity: Vector2;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface LaserBeam {
  id: number;
  start: Vector2;
  end: Vector2;
  width: number;
  damagePerSecond: number;
  life: number;
  maxLife: number;
}

export interface NovaWave {
  id: number;
  position: Vector2;
  radius: number;
  maxRadius: number;
  damage: number;
  life: number;
  maxLife: number;
  hitEnemyIds: Set<number>;
}

export interface AchievementConfig {
  id: string;
  name: string;
  description: string;
  rewardGold: number;
}
