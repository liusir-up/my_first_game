import type { Vector2 } from '../utils/types';

export class Camera {
  position: Vector2 = { x: 0, y: 0 };
  width = 1280;
  height = 720;

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }

  follow(target: Vector2, smoothing: number): void {
    this.position.x += (target.x - this.position.x) * smoothing;
    this.position.y += (target.y - this.position.y) * smoothing;
  }

  worldToScreen(point: Vector2): Vector2 {
    return {
      x: point.x - this.position.x + this.width / 2,
      y: point.y - this.position.y + this.height / 2,
    };
  }
}
