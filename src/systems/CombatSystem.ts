import { FlameZone } from '../entities/FlameZone';
import { Projectile } from '../entities/Projectile';
import type { Enemy } from '../entities/Enemy';
import type { Player } from '../entities/Player';
import type { LaserBeam, NovaWave, Particle, Vector2, WeaponType } from '../utils/types';
import { distanceSq, normalize } from '../utils/math';
import { randomRange } from '../utils/random';
import { createWeapon } from '../weapons/WeaponRegistry';
import type { Weapon, WeaponContext } from '../weapons/Weapon';
import { OrbitShieldWeapon } from '../weapons/OrbitShieldWeapon';

export class CombatSystem {
  projectiles: Projectile[] = [];
  flameZones: FlameZone[] = [];
  laserBeams: LaserBeam[] = [];
  novaWaves: NovaWave[] = [];
  particles: Particle[] = [];
  private readonly weapons = new Map<WeaponType, Weapon>();
  private particleId = 0;

  update(delta: number, player: Player, enemies: Enemy[]): void {
    this.syncWeapons(player);
    const context = this.createContext(player, enemies);
    for (const weapon of this.weapons.values()) {
      weapon.update(delta, context);
    }
    this.updateProjectiles(delta, enemies);
    this.updateParticles(delta);
    this.flameZones = this.flameZones.filter((zone) => zone.life > 0);
    this.laserBeams = this.laserBeams.filter((beam) => beam.life > 0);
    this.novaWaves = this.novaWaves.filter((wave) => wave.life > 0);
  }

  getShieldPositions(player: Player): Vector2[] {
    const shield = this.weapons.get('orbitShield');
    if (!(shield instanceof OrbitShieldWeapon)) {
      return [];
    }
    return shield.getShieldPositions(player.position);
  }

  spawnParticleBurst(position: Vector2, color: string, count: number): void {
    for (let i = 0; i < count; i += 1) {
      const angle = randomRange(0, Math.PI * 2);
      const speed = randomRange(45, 220);
      this.particles.push({
        id: this.particleId++,
        position: { ...position },
        velocity: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
        radius: randomRange(2, 5),
        color,
        life: randomRange(0.28, 0.72),
        maxLife: 0.72,
      });
    }
  }

  private syncWeapons(player: Player): void {
    for (const [type, level] of player.weapons) {
      const existing = this.weapons.get(type);
      if (!existing) {
        this.weapons.set(type, createWeapon(type, level));
      } else {
        existing.level = level;
      }
    }

    for (const type of this.weapons.keys()) {
      if (!player.weapons.has(type)) {
        this.weapons.delete(type);
      }
    }
  }

  private createContext(player: Player, enemies: Enemy[]): WeaponContext {
    return {
      player,
      enemies,
      projectiles: this.projectiles,
      flameZones: this.flameZones,
      laserBeams: this.laserBeams,
      novaWaves: this.novaWaves,
      particles: this.particles,
      spawnParticleBurst: (position, color, count) => this.spawnParticleBurst(position, color, count),
    };
  }

  private updateProjectiles(delta: number, enemies: Enemy[]): void {
    for (const projectile of this.projectiles) {
      projectile.update(delta);
      for (const enemy of enemies) {
        const radius = projectile.radius + enemy.radius;
        if (distanceSq(projectile.position, enemy.position) <= radius * radius) {
          enemy.takeDamage(projectile.damage);
          this.spawnParticleBurst(enemy.position, projectile.color, 5);
          projectile.life = 0;
          break;
        }
      }
    }
    this.projectiles = this.projectiles.filter((projectile) => projectile.life > 0);
  }

  private updateParticles(delta: number): void {
    for (const particle of this.particles) {
      const drift = normalize(particle.velocity);
      particle.position.x += particle.velocity.x * delta;
      particle.position.y += particle.velocity.y * delta;
      particle.velocity.x -= drift.x * 120 * delta;
      particle.velocity.y -= drift.y * 120 * delta;
      particle.life -= delta;
    }
    this.particles = this.particles.filter((particle) => particle.life > 0);
  }
}
