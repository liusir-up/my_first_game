import { progressionBalance } from '../config/gameBalance';
import type { Vector2 } from '../utils/types';
import { distance, normalize } from '../utils/math';

let orbId = 0;

export class ExpOrb {
  readonly id = orbId++;
  position: Vector2;
  value: number;
  radius = 7;
  collected = false;

  constructor(position: Vector2, value: number) {
    this.position = { ...position };
    this.value = value;
  }

  update(delta: number, playerPosition: Vector2): void {
    const dist = distance(this.position, playerPosition);
    if (dist <= progressionBalance.magnetRadius) {
      const direction = normalize({
        x: playerPosition.x - this.position.x,
        y: playerPosition.y - this.position.y,
      });
      const speed = progressionBalance.orbSpeed * (1 + (progressionBalance.magnetRadius - dist) / progressionBalance.magnetRadius);
      this.position.x += direction.x * speed * delta;
      this.position.y += direction.y * speed * delta;
    }
  }
}
