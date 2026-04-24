import type { Vector2 } from '../utils/types';

let projectileId = 0;

export class Projectile {
  readonly id = projectileId++;
  position: Vector2;
  velocity: Vector2;
  radius = 6;
  damage: number;
  life = 1.6;
  trail: Vector2[] = [];
  color: string;

  constructor(position: Vector2, velocity: Vector2, damage: number, color = '#70e8ff', radius = 6) {
    this.position = { ...position };
    this.velocity = { ...velocity };
    this.damage = damage;
    this.color = color;
    this.radius = radius;
  }

  update(delta: number): void {
    this.trail.unshift({ ...this.position });
    this.trail = this.trail.slice(0, 8);
    this.position.x += this.velocity.x * delta;
    this.position.y += this.velocity.y * delta;
    this.life -= delta;
  }
}
