import { getEnemyConfig } from '../registries/EnemyRegistry';
import type { EnemyType, Vector2 } from '../utils/types';
import { normalize } from '../utils/math';

let enemyId = 0;

export class Enemy {
  readonly id = enemyId++;
  readonly type: EnemyType;
  readonly name: string;
  position: Vector2;
  maxHp: number;
  hp: number;
  moveSpeed: number;
  damage: number;
  radius: number;
  exp: number;
  goldChance: number;
  goldMin: number;
  goldMax: number;
  color: string;
  isElite: boolean;
  isBoss: boolean;
  pulseLife = 0;
  pulseRadius = 0;
  pulseDamage = 0;
  hitFlash = 0;
  contactCooldown = 0;
  private specialTimer = 2.5;
  private chargeTimer = 0;
  private chargeDirection: Vector2 = { x: 0, y: 0 };

  constructor(type: EnemyType, position: Vector2, hpMultiplier: number, speedMultiplier: number, isElite = false) {
    const config = getEnemyConfig(type);
    this.type = type;
    this.name = config.name;
    this.isElite = isElite;
    this.isBoss = type === 'boss';
    this.position = { ...position };
    const eliteMultiplier = isElite ? 1.85 : 1;
    this.maxHp = config.maxHp * hpMultiplier * eliteMultiplier;
    this.hp = this.maxHp;
    this.moveSpeed = config.moveSpeed * speedMultiplier * (isElite ? 1.08 : 1);
    this.damage = config.damage * (isElite ? 1.35 : 1);
    this.radius = config.radius * (isElite ? 1.18 : 1);
    this.exp = Math.floor(config.exp * (isElite ? 2.2 : 1));
    this.goldChance = Math.min(1, config.goldChance + (isElite ? 0.28 : 0));
    this.goldMin = Math.floor(config.goldMin * (isElite ? 2 : 1));
    this.goldMax = Math.floor(config.goldMax * (isElite ? 2.6 : 1));
    this.color = isElite ? '#f8e16c' : config.color;
  }

  update(delta: number, target: Vector2): void {
    const direction = normalize({ x: target.x - this.position.x, y: target.y - this.position.y });
    const berserk = this.isBoss && this.hp / this.maxHp <= 0.35 ? 1.45 : 1;

    if (this.isBoss) {
      this.updateBossSpecial(delta, direction);
    }

    const activeDirection = this.chargeTimer > 0 ? this.chargeDirection : direction;
    const chargeMultiplier = this.chargeTimer > 0 ? 2.55 : 1;
    this.position.x += activeDirection.x * this.moveSpeed * berserk * chargeMultiplier * delta;
    this.position.y += activeDirection.y * this.moveSpeed * berserk * chargeMultiplier * delta;
    this.hitFlash = Math.max(0, this.hitFlash - delta);
    this.contactCooldown = Math.max(0, this.contactCooldown - delta);
    this.pulseLife = Math.max(0, this.pulseLife - delta);
  }

  takeDamage(amount: number): boolean {
    this.hp -= amount;
    this.hitFlash = 0.08;
    return this.hp <= 0;
  }

  private updateBossSpecial(delta: number, direction: Vector2): void {
    this.specialTimer -= delta;
    this.chargeTimer = Math.max(0, this.chargeTimer - delta);
    if (this.specialTimer > 0) {
      return;
    }

    this.specialTimer = this.hp / this.maxHp <= 0.35 ? 2.2 : 3.8;
    this.chargeTimer = 0.55;
    this.chargeDirection = direction;
    this.pulseLife = 0.45;
    this.pulseRadius = this.radius + 88;
    this.pulseDamage = this.damage * 0.85;
  }
}
