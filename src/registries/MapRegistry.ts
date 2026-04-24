import { mapConfigs, type MapConfig } from '../config/mapConfig';
import type { MapId } from '../utils/types';

const registry = new Map<MapId, MapConfig>();

export const registerMap = (config: MapConfig): void => {
  registry.set(config.id, config);
};

export const registerDefaultMaps = (): void => {
  mapConfigs.forEach(registerMap);
};

export const getMap = (id: MapId): MapConfig => {
  const config = registry.get(id);
  if (!config) {
    throw new Error(`Map is not registered: ${id}`);
  }
  return config;
};

export const getAllMaps = (): MapConfig[] => Array.from(registry.values());
