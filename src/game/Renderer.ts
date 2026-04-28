import type { CombatSystem } from '../systems/CombatSystem';
import type { MapConfig } from '../config/mapConfig';
import type { Enemy } from '../entities/Enemy';
import type { ExpOrb } from '../entities/ExpOrb';
import type { Player } from '../entities/Player';
import type { CharacterId, DamageNumber, GameSettings, Particle, Vector2 } from '../utils/types';
import { backgroundAssets, enemyShipAssets, pickupAssets, playerShipAssets } from '../assets/gameAssets';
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
  private readonly images = new Map<string, HTMLImageElement>();
  private pixelRatio = 1;
  private playerAngle = -Math.PI / 2;

  constructor(private readonly host: HTMLElement, private readonly camera: Camera) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'game-canvas';
    const ctx = this.canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is not available.');
    }
    this.ctx = ctx;
    this.preloadAssets();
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
    state.combat.flameZones.forEach((zone) => this.drawElectroZone(zone, state.settings));
    state.orbs.forEach((orb) => this.drawEnergyChip(orb, state.elapsed));
    state.combat.laserBeams.forEach((beam) => {
      const start = this.camera.worldToScreen(beam.start);
      const end = this.camera.worldToScreen(beam.end);
      const alpha = Math.max(0, beam.life / beam.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#d9fbff';
      ctx.shadowColor = '#7df9ff';
      ctx.shadowBlur = state.settings.quality === 'low' ? 8 : 28;
      ctx.lineWidth = beam.width * 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = beam.width * 0.8;
      ctx.stroke();
      ctx.restore();
    });
    state.combat.novaWaves.forEach((wave) => {
      const p = this.camera.worldToScreen(wave.position);
      const alpha = Math.max(0, wave.life / wave.maxLife);
      ctx.save();
      ctx.strokeStyle = `rgba(168, 85, 247, ${alpha})`;
      ctx.shadowColor = '#a855f7';
      ctx.shadowBlur = state.settings.quality === 'low' ? 8 : 32;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, wave.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(125, 249, 255, ${alpha * 0.65})`;
      ctx.lineWidth = 2;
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
      this.drawGlowCircle(p.x, p.y, projectile.radius, '#7df9ff', 18);
      ctx.fillStyle = '#e0ffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(2, projectile.radius * 0.45), 0, Math.PI * 2);
      ctx.fill();
    });
    state.enemies.forEach((enemy) => this.drawEnemyCraft(enemy, state.player.position));
    state.combat.getShieldPositions(state.player).forEach((pos) => {
      const p = this.camera.worldToScreen(pos);
      this.drawDroneOrb(p.x, p.y, 14, '#9cfffb');
    });
    this.drawPlayerCraft(state.player);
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
      gradient.addColorStop(0, `rgba(125, 249, 255, ${state.levelFlash * 0.22})`);
      gradient.addColorStop(1, 'rgba(125, 249, 255, 0)');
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
    const background = this.getImage(backgroundAssets[map.id]);
    if (background) {
      const tileSize = 1024;
      const offsetX = -((this.camera.position.x * 0.18) % tileSize);
      const offsetY = -((this.camera.position.y * 0.18) % tileSize);
      for (let x = offsetX - tileSize; x < this.camera.width + tileSize; x += tileSize) {
        for (let y = offsetY - tileSize; y < this.camera.height + tileSize; y += tileSize) {
          ctx.drawImage(background, x, y, tileSize, tileSize);
        }
      }
      ctx.fillStyle = map.id === 'forest' ? 'rgba(0, 20, 42, 0.48)' : 'rgba(21, 8, 34, 0.5)';
      ctx.fillRect(0, 0, this.camera.width, this.camera.height);
    } else {
      const gradient = ctx.createLinearGradient(0, 0, this.camera.width, this.camera.height);
      gradient.addColorStop(0, map.backgroundA);
      gradient.addColorStop(0.55, '#020617');
      gradient.addColorStop(1, map.backgroundB);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, this.camera.width, this.camera.height);
    }

    const particleCount = settings.quality === 'low' || settings.lowPerformanceMode ? 18 : 46;
    for (let i = 0; i < particleCount; i += 1) {
      const x = (i * 137 + elapsed * (22 + (i % 3) * 7)) % this.camera.width;
      const y = (i * 89 + elapsed * (16 + (i % 4) * 5)) % this.camera.height;
      ctx.fillStyle = `rgba(199, 242, 255, ${0.08 + (i % 4) * 0.025})`;
      ctx.fillRect(x, y, i % 5 === 0 ? 4 : 2, 2);
    }
  }

  private drawWorldBounds(): void {
    const topLeft = this.camera.worldToScreen({ x: worldBounds.minX, y: worldBounds.minY });
    const width = worldBounds.maxX - worldBounds.minX;
    const height = worldBounds.maxY - worldBounds.minY;
    this.ctx.strokeStyle = 'rgba(125, 249, 255, 0.18)';
    this.ctx.lineWidth = 3;
    this.ctx.strokeRect(topLeft.x, topLeft.y, width, height);
  }

  private drawElectroZone(zone: { position: Vector2; radius: number; life: number; maxLife: number }, settings: GameSettings): void {
    const ctx = this.ctx;
    const p = this.camera.worldToScreen(zone.position);
    const alpha = Math.max(0, zone.life / zone.maxLife);
    const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, zone.radius);
    gradient.addColorStop(0, `rgba(56, 189, 248, ${0.22 * alpha})`);
    gradient.addColorStop(0.56, `rgba(168, 85, 247, ${0.16 * alpha})`);
    gradient.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(p.x, p.y, zone.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(125, 249, 255, ${0.34 * alpha})`;
    ctx.lineWidth = settings.quality === 'low' ? 1 : 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, zone.radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();
  }

  private drawPlayerCraft(player: Player): void {
    const p = this.camera.worldToScreen(player.position);
    if (Math.abs(player.velocity.x) + Math.abs(player.velocity.y) > 1) {
      this.playerAngle = Math.atan2(player.velocity.y, player.velocity.x);
    }
    const palette = this.getPlayerPalette(player.characterId);
    const size = player.radius;
    this.drawGlowCircle(p.x, p.y, size * 0.86, palette.glow, 28);
    this.ctx.save();
    this.ctx.translate(p.x, p.y);
    this.ctx.rotate(this.playerAngle + Math.PI / 2);
    const image = this.getImage(playerShipAssets[player.characterId]);
    if (image) {
      this.drawThruster(size, palette.engine);
      const spriteSize = size * 4.3;
      this.ctx.drawImage(image, -spriteSize / 2, -spriteSize / 2, spriteSize, spriteSize);
    } else {
      this.drawThruster(size, palette.engine);
      this.drawShipHull(size, palette.primary, palette.accent, player.characterId);
    }
    if (player.invulnerableTimer > 0) {
      this.ctx.strokeStyle = 'rgba(255,255,255,0.86)';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, size * 1.25, 0, Math.PI * 2);
      this.ctx.stroke();
    }
    this.ctx.restore();
  }

  private drawEnemyCraft(enemy: Enemy, target: Vector2): void {
    const ctx = this.ctx;
    const p = this.camera.worldToScreen(enemy.position);
    const color = enemy.hitFlash > 0 ? '#ffffff' : enemy.color;
    const angle = Math.atan2(target.y - enemy.position.y, target.x - enemy.position.x) + Math.PI / 2;
    this.drawGlowCircle(p.x, p.y, enemy.radius * 0.76, color, enemy.type === 'boss' ? 42 : 22);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(angle);
    const image = this.getImage(enemyShipAssets[enemy.type]);
    if (image) {
      const spriteSize = enemy.radius * (enemy.type === 'boss' ? 3.8 : enemy.type === 'tank' ? 3.35 : 3.6);
      ctx.globalAlpha = enemy.hitFlash > 0 ? 0.72 : 1;
      ctx.drawImage(image, -spriteSize / 2, -spriteSize / 2, spriteSize, spriteSize);
    } else {
      ctx.fillStyle = enemy.hitFlash > 0 ? '#ffffff' : color;
      ctx.strokeStyle = enemy.isElite ? '#fef08a' : 'rgba(226, 232, 240, 0.78)';
      ctx.lineWidth = enemy.type === 'boss' ? 3 : 2;
      if (enemy.type === 'runner') {
        this.drawRunnerEnemy(enemy.radius);
      } else if (enemy.type === 'tank') {
        this.drawTankEnemy(enemy.radius);
      } else if (enemy.type === 'boss') {
        this.drawBossEnemy(enemy.radius);
      } else {
        this.drawScoutEnemy(enemy.radius);
      }
    }
    ctx.restore();

    if (enemy.isElite) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, enemy.radius + 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (enemy.pulseLife > 0) {
      ctx.strokeStyle = `rgba(168, 85, 247, ${enemy.pulseLife * 1.8})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, enemy.pulseRadius, 0, Math.PI * 2);
      ctx.stroke();
    }
    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(p.x - enemy.radius, p.y - enemy.radius - 12, enemy.radius * 2, 4);
    ctx.fillStyle = enemy.isBoss ? '#c084fc' : '#fef08a';
    ctx.fillRect(p.x - enemy.radius, p.y - enemy.radius - 12, enemy.radius * 2 * hpRatio, 4);
  }

  private drawScoutEnemy(radius: number): void {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 1.15);
    ctx.lineTo(radius * 0.8, radius * 0.55);
    ctx.lineTo(0, radius * 0.2);
    ctx.lineTo(-radius * 0.8, radius * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  private drawRunnerEnemy(radius: number): void {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 1.35);
    ctx.lineTo(radius * 0.48, radius * 0.9);
    ctx.lineTo(0, radius * 0.48);
    ctx.lineTo(-radius * 0.48, radius * 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(187, 247, 208, 0.86)';
    ctx.beginPath();
    ctx.moveTo(-radius * 0.9, radius * 0.2);
    ctx.lineTo(radius * 0.9, radius * 0.2);
    ctx.stroke();
  }

  private drawTankEnemy(radius: number): void {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 1.05);
    ctx.lineTo(radius * 1.05, -radius * 0.2);
    ctx.lineTo(radius * 0.75, radius * 0.9);
    ctx.lineTo(-radius * 0.75, radius * 0.9);
    ctx.lineTo(-radius * 1.05, -radius * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 237, 213, 0.78)';
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.72);
    ctx.lineTo(0, radius * 0.72);
    ctx.stroke();
  }

  private drawBossEnemy(radius: number): void {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 1.25);
    ctx.lineTo(radius * 1.38, -radius * 0.25);
    ctx.lineTo(radius * 1.05, radius * 0.95);
    ctx.lineTo(radius * 0.35, radius * 0.55);
    ctx.lineTo(0, radius * 1.18);
    ctx.lineTo(-radius * 0.35, radius * 0.55);
    ctx.lineTo(-radius * 1.05, radius * 0.95);
    ctx.lineTo(-radius * 1.38, -radius * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.38, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawEnergyChip(orb: ExpOrb, elapsed: number): void {
    const ctx = this.ctx;
    const p = this.camera.worldToScreen(orb.position);
    const pulse = 1 + Math.sin(elapsed * 6 + orb.id) * 0.08;
    const size = orb.radius * 1.9 * pulse;
    this.drawGlowCircle(p.x, p.y, orb.radius, '#8cff56', 14);
    const image = this.getImage(pickupAssets.dataChip);
    if (image) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(elapsed * 1.8 + orb.id);
      ctx.drawImage(image, -size * 1.45, -size * 1.45, size * 2.9, size * 2.9);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(elapsed * 1.8 + orb.id);
    ctx.fillStyle = '#a7f3d0';
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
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
    const centerX = this.camera.width / 2;
    const centerY = 138;
    const bannerWidth = Math.min(720, this.camera.width - 56);
    const bannerHeight = 58;
    ctx.save();
    ctx.fillStyle = 'rgba(8, 13, 31, 0.72)';
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.42)';
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.roundRect(centerX - bannerWidth / 2, centerY - bannerHeight / 2, bannerWidth, bannerHeight, 8);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '900 28px Inter, system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = '#a855f7';
    ctx.shadowBlur = 18;
    ctx.fillText(message, centerX, centerY + 10);
    ctx.restore();
  }

  private drawShipHull(radius: number, primary: string, accent: string, type: CharacterId): void {
    const ctx = this.ctx;
    const width = type === 'ranger' ? 0.86 : type === 'mage' ? 1.12 : 1;
    ctx.fillStyle = primary;
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.88)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 1.35);
    ctx.lineTo(radius * width, radius * 0.75);
    ctx.lineTo(radius * 0.28, radius * 0.38);
    ctx.lineTo(0, radius * 1.05);
    ctx.lineTo(-radius * 0.28, radius * 0.38);
    ctx.lineTo(-radius * width, radius * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.78);
    ctx.lineTo(radius * 0.24, radius * 0.15);
    ctx.lineTo(0, radius * 0.44);
    ctx.lineTo(-radius * 0.24, radius * 0.15);
    ctx.closePath();
    ctx.fill();
  }

  private drawThruster(radius: number, color: string): void {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, radius * 0.58, 0, radius * 1.8);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(-radius * 0.28, radius * 0.62);
    ctx.lineTo(0, radius * 1.9);
    ctx.lineTo(radius * 0.28, radius * 0.62);
    ctx.closePath();
    ctx.fill();
  }

  private drawDroneOrb(x: number, y: number, radius: number, color: string): void {
    this.drawGlowCircle(x, y, radius, color, 22);
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.65, 0, Math.PI * 2);
    ctx.stroke();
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

  private getPlayerPalette(type: CharacterId): { primary: string; accent: string; engine: string; glow: string } {
    if (type === 'ranger') {
      return { primary: '#22c55e', accent: '#dcfce7', engine: '#86efac', glow: '#22c55e' };
    }
    if (type === 'mage') {
      return { primary: '#a855f7', accent: '#f5d0fe', engine: '#c084fc', glow: '#a855f7' };
    }
    return { primary: '#38bdf8', accent: '#e0f2fe', engine: '#7df9ff', glow: '#38bdf8' };
  }

  private preloadAssets(): void {
    [
      ...Object.values(backgroundAssets),
      ...Object.values(playerShipAssets),
      ...Object.values(enemyShipAssets),
      pickupAssets.dataChip,
    ].forEach((src) => {
      if (this.images.has(src)) {
        return;
      }
      const image = new Image();
      image.src = src;
      this.images.set(src, image);
    });
  }

  private getImage(src: string): HTMLImageElement | null {
    const image = this.images.get(src);
    return image?.complete && image.naturalWidth > 0 ? image : null;
  }
}
