import type { GameSettings, MetaUpgradeId, SaveData } from '../utils/types';

const SAVE_KEY = 'survivor-arena-save-v1';

const defaultSettings: GameSettings = {
  soundEnabled: true,
  quality: 'high',
  showDamageNumbers: true,
  particlesEnabled: true,
  lowPerformanceMode: false,
};

const defaultMeta: Record<MetaUpgradeId, number> = {
  maxHp: 0,
  attackPower: 0,
  moveSpeed: 0,
  expGain: 0,
  goldGain: 0,
};

export class SaveManager {
  load(): SaveData {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) {
      return this.createDefaultSave();
    }

    try {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      return {
        totalGold: parsed.totalGold ?? 0,
        meta: { ...defaultMeta, ...(parsed.meta ?? {}) },
        discoveredEnemies: parsed.discoveredEnemies ?? [],
        unlockedWeapons: parsed.unlockedWeapons ?? ['magicMissile'],
        unlockedCharacters: parsed.unlockedCharacters ?? ['warrior'],
        selectedCharacterId: parsed.selectedCharacterId ?? 'warrior',
        selectedMapId: parsed.selectedMapId ?? 'forest',
        achievements: parsed.achievements ?? [],
        settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
      };
    } catch {
      return this.createDefaultSave();
    }
  }

  save(data: SaveData): void {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  }

  reset(): SaveData {
    const data = this.createDefaultSave();
    this.save(data);
    return data;
  }

  private createDefaultSave(): SaveData {
    return {
      totalGold: 0,
      meta: { ...defaultMeta },
      discoveredEnemies: [],
      unlockedWeapons: ['magicMissile'],
      unlockedCharacters: ['warrior'],
      selectedCharacterId: 'warrior',
      selectedMapId: 'forest',
      achievements: [],
      settings: { ...defaultSettings },
    };
  }
}
