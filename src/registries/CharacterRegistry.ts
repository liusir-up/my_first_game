import { characterConfigs, type CharacterConfig } from '../config/characterConfig';
import type { CharacterId } from '../utils/types';

const registry = new Map<CharacterId, CharacterConfig>();

export const registerCharacter = (config: CharacterConfig): void => {
  registry.set(config.id, config);
};

export const registerDefaultCharacters = (): void => {
  characterConfigs.forEach(registerCharacter);
};

export const getCharacter = (id: CharacterId): CharacterConfig => {
  const config = registry.get(id);
  if (!config) {
    throw new Error(`Character is not registered: ${id}`);
  }
  return config;
};

export const getAllCharacters = (): CharacterConfig[] => Array.from(registry.values());
