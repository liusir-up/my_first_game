import type { Enemy } from '../entities/Enemy';
import type { Player } from '../entities/Player';
import type { RunStats, UpgradeOption } from '../utils/types';

export interface GameEventMap {
  enemyDeath: { enemy: Enemy; run: RunStats; player: Player };
  playerLevelUp: { level: number; run: RunStats };
  bossSpawn: { message: string };
  bossDefeated: { run: RunStats };
  achievementUnlocked: { id: string; name: string; rewardGold: number };
  toast: { message: string; tone?: 'info' | 'success' | 'danger' };
  upgradePicked: { option: UpgradeOption };
}

type EventHandler<T> = (payload: T) => void;

export class EventBus {
  private readonly handlers = new Map<keyof GameEventMap, Set<EventHandler<GameEventMap[keyof GameEventMap]>>>();

  on<K extends keyof GameEventMap>(type: K, handler: EventHandler<GameEventMap[K]>): () => void {
    const handlers = this.handlers.get(type) ?? new Set<EventHandler<GameEventMap[keyof GameEventMap]>>();
    handlers.add(handler as EventHandler<GameEventMap[keyof GameEventMap]>);
    this.handlers.set(type, handlers);
    return () => handlers.delete(handler as EventHandler<GameEventMap[keyof GameEventMap]>);
  }

  emit<K extends keyof GameEventMap>(type: K, payload: GameEventMap[K]): void {
    const handlers = this.handlers.get(type);
    if (!handlers) {
      return;
    }
    handlers.forEach((handler) => handler(payload));
  }
}
