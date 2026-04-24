import { difficultyBalance, spawnBalance } from '../config/gameBalance';
import { Enemy } from '../entities/Enemy';
import type { MapConfig } from '../config/mapConfig';
import type { EnemyType, Vector2 } from '../utils/types';
import { pickOne, randomRange } from '../utils/random';

export class EnemySpawnSystem {
  private spawnTimer = 0;
  private bossTimer = 0;
  private announcements: string[] = [];
  private map: MapConfig | null = null;
  private lowPerformanceMode = false;

  setMap(map: MapConfig): void {
    this.map = map;
    this.spawnTimer = 0;
    this.bossTimer = 0;
    this.announcements = [];
  }

  setLowPerformanceMode(enabled: boolean): void {
    this.lowPerformanceMode = enabled;
  }

  update(delta: number, elapsed: number, playerPosition: Vector2, enemies: Enemy[]): void {
    this.spawnTimer -= delta;
    this.bossTimer += delta;

    const minutes = elapsed / 60;
    const maxMultiplier = this.map?.maxEnemyMultiplier ?? 1;
    const performanceMultiplier = this.lowPerformanceMode ? 0.62 : 1;
    const maxEnemies = Math.floor(
      (spawnBalance.maxEnemiesBase + minutes * spawnBalance.maxEnemiesPerMinute)
        * maxMultiplier
        * performanceMultiplier,
    );
    if (enemies.length >= maxEnemies) {
      return;
    }

    if (this.bossTimer >= spawnBalance.bossInterval) {
      this.bossTimer = 0;
      enemies.push(this.createEnemy('boss', playerPosition, elapsed));
      this.announcements.push('Boss 已进入竞技场！');
      return;
    }

    const interval = Math.max(
      spawnBalance.minInterval,
      (spawnBalance.baseInterval - minutes * 0.16) / (this.map?.spawnRateMultiplier ?? 1),
    );

    if (this.spawnTimer <= 0) {
      this.spawnTimer = interval;
      const batch = 1 + Math.floor(minutes * difficultyBalance.spawnBatchPerMinute);
      for (let i = 0; i < batch && enemies.length < maxEnemies; i += 1) {
        enemies.push(this.createEnemy(this.rollEnemyType(minutes), playerPosition, elapsed));
      }
    }
  }

  consumeAnnouncements(): string[] {
    const result = [...this.announcements];
    this.announcements = [];
    return result;
  }

  private rollEnemyType(minutes: number): EnemyType {
    if (minutes < 1) {
      return pickOne<EnemyType>(this.map?.enemyPool ?? ['grunt', 'runner']);
    }
    if (minutes < 3) {
      return pickOne<EnemyType>(this.map?.enemyPool ?? ['grunt', 'grunt', 'runner', 'tank']);
    }
    return pickOne<EnemyType>(this.map?.enemyPool ?? ['grunt', 'runner', 'runner', 'tank', 'tank']);
  }

  private createEnemy(type: EnemyType, playerPosition: Vector2, elapsed: number): Enemy {
    const angle = randomRange(0, Math.PI * 2);
    const distance = spawnBalance.spawnDistance + (type === 'boss' ? 260 : 0) + randomRange(-90, 160);
    const position = {
      x: playerPosition.x + Math.cos(angle) * distance,
      y: playerPosition.y + Math.sin(angle) * distance,
    };
    const minutes = elapsed / 60;
    const hpMultiplier = (1 + minutes * difficultyBalance.enemyHpPerMinute)
      * (this.map?.enemyHpMultiplier ?? 1)
      * (type === 'boss' ? this.map?.bossHpMultiplier ?? 1 : 1);
    const speedMultiplier = (1 + minutes * difficultyBalance.enemySpeedPerMinute) * (this.map?.enemySpeedMultiplier ?? 1);
    const eliteChance = type !== 'boss' ? Math.min(0.28, Math.max(0, (elapsed - 120) / 600)) : 0;
    return new Enemy(type, position, hpMultiplier, speedMultiplier, Math.random() < eliteChance);
  }
}
