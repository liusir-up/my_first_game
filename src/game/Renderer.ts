import type { CombatSystem } from '../systems/CombatSystem';
import type { MapConfig } from '../config/mapConfig';
import type { Enemy } from '../entities/Enemy';
import type { ExpOrb } from '../entities/ExpOrb';
import type { Player } from '../entities/Player';
import type { DamageNumber, GameSettings, Particle } from '../utils/types';
import { worldBounds } from '../config/gameBalance';
import type { Camera } from './Camera';

export interface RenderState {
  player: Player;
  enemies: Enemy[];
  orbs: ExpOrb[];
  combat: CombatSystem;
  elapsed: number;
  damageNumbers: DamageNumber[];
  hurtFlash: number;
  levelFlash: number;
  bossMessage: string;
  map: MapConfig;
  settings: GameSettings;
  paused: boolean;
}

export class Renderer {
  readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private pixelRatio = 1;

  constructor(private readonly host: HTMLElement, private readonly camera: Camera) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'game-canvas';
    const ctx = this.canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is not available.');
    }
    this.ctx = ctx;
    this.host.appendChild(this.canvas);
    this.resize();
    window.addEventListener('resize', this.resize);
  }

  destroy(): void {
    window.removeEventListener('resize', this.resize);
  }

  render(state: RenderState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.clearRect(0, 0, this.camera.width, this.camera.height);
    this.drawBackground(state.elapsed, state.map, state.settings);
    this.drawWorldBounds();
    state.combat.flameZones.forEach((zone) => {
      const p = this.camera.worldToScreen(zone.position);
      const alpha = Math.max(0, zone.life / zone.maxLife);
      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, zone.radius);
      gradient.addColorStop(0, `rgba(255, 120, 42, ${0.35 * alpha})`);
      gradient.addColorStop(1, 'rgba(255, 80, 30, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(p.x, p.y, zone.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    state.orbs.forEach((orb) => this.drawOrb(orb));
    state.combat.laserBeams.forEach((beam) => {
      const start = this.camera.worldToScreen(beam.start);
      const end = this.camera.worldToScreen(beam.end);
      const alpha = Math.max(0, beam.life / beam.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#7df9ff';
      ctx.shadowColor = '#7df9ff';
      ctx.shadowBlur = state.settings.quality === 'low' ? 8 : 28;
      ctx.lineWidth = beam.width * 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      ctx.restore();
    });
    state.combat.novaWaves.forEach((wave) => {
      const p = this.camera.worldToScreen(wave.position);
      const alpha = Math.max(0, wave.life / wave.maxLife);
      ctx.save();
      ctx.strokeStyle = `rgba(216, 180, 254, ${alpha})`;
      ctx.shadowColor = '#d8b4fe';
      ctx.shadowBlur = state.settings.quality === 'low' ? 8 : 32;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, wave.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
    state.combat.projectiles.forEach((projectile) => {
      projectile.trail.forEach((trail, index) => {
        const p = this.camera.worldToScreen(trail);
        ctx.fillStyle = `rgba(80, 220, 255, ${0.18 - index * 0.018})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(2, projectile.radius - index * 0.35), 0, Math.PI * 2);
        ctx.fill();
      });
      const p = this.camera.worldToScreen(projectile.position);
      this.drawGlowCircle(p.x, p.y, projectile.radius, projectile.color, 18);
    });
    state.enemies.forEach((enemy) => this.drawEnemy(enemy));
    state.combat.getShieldPositions(state.player).forEach((pos) => {
      const p = this.camera.worldToScreen(pos);
      this.drawGlowCircle(p.x, p.y, 14, '#9cfffb', 22);
    });
    this.drawPlayer(state.player);
    if (state.settings.particlesEnabled) {
      const particles = state.settings.lowPerformanceMode
        ? state.combat.particles.slice(0, 80)
        : state.combat.particles;
      particles.forEach((particle) => this.drawParticle(particle, state.settings));
    }
    state.damageNumbers.forEach((number) => this.drawDamageNumber(number));
    if (state.hurtFlash > 0) {
      ctx.fillStyle = `rgba(255, 48, 80, ${state.hurtFlash * 0.28})`;
      ctx.fillRect(0, 0, this.camera.width, this.camera.height);
    }
    if (state.levelFlash > 0) {
      const gradient = ctx.createRadialGradient(
        this.camera.width / 2,
        this.camera.height / 2,
        0,
        this.camera.width / 2,
        this.camera.height / 2,
        Math.max(this.camera.width, this.camera.height) * 0.55,
      );
      gradient.addColorStop(0, `rgba(216, 180, 254, ${state.levelFlash * 0.22})`);
      gradient.addColorStop(1, 'rgba(216, 180, 254, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, this.camera.width, this.camera.height);
    }
    if (state.bossMessage) {
      this.drawBossMessage(state.bossMessage);
    }
    if (state.paused) {
      ctx.fillStyle = 'rgba(2, 6, 18, 0.34)';
      ctx.fillRect(0, 0, this.camera.width, this.camera.height);
    }
    ctx.restore();
  }

  private resize = (): void => {
    this.pixelRatio = Math.max(1, window.devicePixelRatio || 1);
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.canvas.width = Math.floor(width * this.pixelRatio);
    this.canvas.height = Math.floor(height * this.pixelRatio);
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;
    this.ctx.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    this.camera.resize(width, height);
  };

  private drawBackground(elapsed: number, map: MapConfig, settings: GameSettings): void {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, this.camera.width, this.camera.height);
    gradient.addColorStop(0, map.backgroundA);
    gradient.addColorStop(0.55, '#0a1230');
    gradient.addColorStop(1, map.backgroundB);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.camera.width, this.camera.height);

    const gridSize = 90;
    const offsetX = -((this.camera.position.x * 0.35) % gridSize);
    const offsetY = -((this.camera.position.y * 0.35) % gridSize);
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.08)';
    ctx.lineWidth = 1;
    for (let x = offsetX; x < this.camera.width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.camera.height);
      ctx.stroke();
    }
    for (let y = offsetY; y < this.camera.height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.camera.width, y);
      ctx.stroke();
    }

    const particleCount = settings.quality === 'low' || settings.lowPerformanceMode ? 10 : 28;
    for (let i = 0; i < particleCount; i += 1) {
      const x = (i * 137 + elapsed * 18) % this.camera.width;
      const y = (i * 89 + elapsed * 11) % this.camera.height;
      ctx.fillStyle = `rgba(125, 249, 255, ${0.08 + (i % 4) * 0.025})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  private drawWorldBounds(): void {
    const topLeft = this.camera.worldToScreen({ x: worldBounds.minX, y: worldBounds.minY });
    const width = worldBounds.maxX - worldBounds.minX;
    const height = worldBounds.maxY - worldBounds.minY;
    this.ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    this.ctx.lineWidth = 3;
    this.ctx.strokeRect(topLeft.x, topLeft.y, width, height);
  }

  private drawPlayer(player: Player): void {
    const p = this.camera.worldToScreen(player.position);
    const color = player.invulnerableTimer > 0 ? '#ffffff' : '#3df8ff';
    this.drawGlowCircle(p.x, p.y, player.radius, color, 34);
    this.ctx.fillStyle = '#04131f';
    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, player.radius * 0.45, 0, Math.PI * 2);
    this.ctx.fill();
  }

  private drawEnemy(enemy: Enemy): void {
    const p = this.camera.worldToScreen(enemy.position);
    const color = enemy.hitFlash > 0 ? '#ffffff' : enemy.color;
    this.drawGlowCircle(p.x, p.y, enemy.radius, color, enemy.type === 'boss' ? 42 : 24);
    if (enemy.isElite) {
      this.ctx.strokeStyle = '#fef08a';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, enemy.radius + 5, 0, Math.PI * 2);
      this.ctx.stroke();
    }
    if (enemy.pulseLife > 0) {
      this.ctx.strokeStyle = `rgba(255, 77, 141, ${enemy.pulseLife * 1.8})`;
      this.ctx.lineWidth = 4;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, enemy.pulseRadius, 0, Math.PI * 2);
      this.ctx.stroke();
    }
    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
    this.ctx.fillStyle = 'rgba(0,0,0,0.55)';
    this.ctx.fillRect(p.x - enemy.radius, p.y - enemy.radius - 12, enemy.radius * 2, 4);
    this.ctx.fillStyle = '#fef08a';
    this.ctx.fillRect(p.x - enemy.radius, p.y - enemy.radius - 12, enemy.radius * 2 * hpRatio, 4);
  }

  private drawOrb(orb: ExpOrb): void {
    const p = this.camera.worldToScreen(orb.position);
    this.drawGlowCircle(p.x, p.y, orb.radius, '#8cff56', 14);
  }

  private drawDamageNumber(number: DamageNumber): void {
    const p = this.camera.worldToScreen(number.position);
    const alpha = Math.max(0, number.life / number.maxLife);
    this.ctx.fillStyle = `rgba(255, 245, 157, ${alpha})`;
    this.ctx.font = '700 14px Inter, system-ui, sans-serif';
    this.ctx.fillText(Math.ceil(number.value).toString(), p.x, p.y - (1 - alpha) * 24);
  }

  private drawParticle(particle: Particle, settings: GameSettings): void {
    const p = this.camera.worldToScreen(particle.position);
    const alpha = Math.max(0, particle.life / particle.maxLife);
    this.ctx.fillStyle = particle.color.replace(')', `, ${alpha})`).startsWith('rgb')
      ? particle.color
      : particle.color;
    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    this.drawGlowCircle(p.x, p.y, particle.radius, particle.color, settings.quality === 'low' ? 3 : 12);
    this.ctx.restore();
  }

  private drawBossMessage(message: string): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '900 28px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#ff4d8d';
    ctx.shadowBlur = 18;
    ctx.fillText(message, this.camera.width / 2, 96);
    ctx.restore();
  }

  private drawGlowCircle(x: number, y: number, radius: number, color: string, glow: number): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
