import type { Vector2 } from '../utils/types';

let flameZoneId = 0;

export class FlameZone {
  readonly id = flameZoneId++;
  position: Vector2;
  radius: number;
  damagePerSecond: number;
  life: number;
  maxLife: number;

  constructor(position: Vector2, radius: number, damagePerSecond: number, life: number) {
    this.position = { ...position };
    this.radius = radius;
    this.damagePerSecond = damagePerSecond;
    this.life = life;
    this.maxLife = life;
  }

  update(delta: number): void {
    this.life -= delta;
  }
}
