import { pickupAssets, weaponIconAssets } from '../assets/gameAssets';
import { weaponConfigs } from '../config/weaponConfig';
import type { Enemy } from '../entities/Enemy';
import type { Player } from '../entities/Player';
import type { RunStats } from '../utils/types';
import { formatTime } from '../utils/math';

export class HUD {
  readonly element: HTMLDivElement;
  private hpFill: HTMLDivElement;
  private expFill: HTMLDivElement;
  private stats: HTMLDivElement;
  private weapons: HTMLDivElement;
  private minimap: HTMLCanvasElement;
  private minimapCtx: CanvasRenderingContext2D;
  private displayedHpRatio = 1;
  private displayedExpRatio = 0;

  constructor(host: HTMLElement) {
    this.element = document.createElement('div');
    this.element.className = 'hud hidden';
    this.element.innerHTML = `
      <div class="hud-bars">
        <div class="bar-label"><span>装甲</span><strong data-hp>0 / 0</strong></div>
        <div class="bar"><div class="bar-fill hp-fill"></div></div>
        <div class="bar-label"><span>能量</span><strong data-level>系统 1</strong></div>
        <div class="bar"><div class="bar-fill exp-fill"></div></div>
        <div class="hud-stats"></div>
      </div>
      <div class="weapon-strip"></div>
      <canvas class="minimap" width="124" height="124"></canvas>
    `;
    this.hpFill = this.element.querySelector<HTMLDivElement>('.hp-fill')!;
    this.expFill = this.element.querySelector<HTMLDivElement>('.exp-fill')!;
    this.stats = this.element.querySelector<HTMLDivElement>('.hud-stats')!;
    this.weapons = this.element.querySelector<HTMLDivElement>('.weapon-strip')!;
    this.minimap = this.element.querySelector<HTMLCanvasElement>('.minimap')!;
    const minimapCtx = this.minimap.getContext('2d');
    if (!minimapCtx) {
      throw new Error('Minimap context is not available.');
    }
    this.minimapCtx = minimapCtx;
    host.appendChild(this.element);
  }

  show(): void {
    this.element.classList.remove('hidden');
  }

  hide(): void {
    this.element.classList.add('hidden');
  }

  update(player: Player, run: RunStats, enemies: Enemy[]): void {
    const hpRatio = Math.max(0, player.stats.hp / player.stats.maxHp);
    const expRatio = Math.max(0, player.stats.exp / player.stats.expToNextLevel);
    this.displayedHpRatio += (hpRatio - this.displayedHpRatio) * 0.18;
    this.displayedExpRatio += (expRatio - this.displayedExpRatio) * 0.18;
    this.hpFill.style.width = `${this.displayedHpRatio * 100}%`;
    this.expFill.style.width = `${this.displayedExpRatio * 100}%`;
    this.element.querySelector<HTMLElement>('[data-hp]')!.textContent =
      `${Math.ceil(player.stats.hp)} / ${Math.ceil(player.stats.maxHp)}`;
    this.element.querySelector<HTMLElement>('[data-level]')!.textContent = `系统 ${player.stats.level}`;
    this.stats.innerHTML = `
      <span>${formatTime(run.elapsed)}</span>
      <span>击坠 ${run.kills}</span>
      <span>连锁 ${run.maxCombo}</span>
      <span class="gold-stat"><img src="${pickupAssets.alloyCoin}" alt="" />合金币 ${player.stats.gold}</span>
    `;
    this.weapons.innerHTML = Array.from(player.weapons.entries())
      .map(([type, level]) => `
        <span>
          <img class="weapon-icon" src="${weaponIconAssets[type]}" alt="" />
          ${weaponConfigs[type].name} <b>${level}</b>
        </span>
      `)
      .join('');
    this.drawMinimap(player, enemies);
  }

  private drawMinimap(player: Player, enemies: Enemy[]): void {
    const ctx = this.minimapCtx;
    const size = this.minimap.width;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(2, 6, 18, 0.72)';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(125, 249, 255, 0.25)';
    ctx.strokeRect(0.5, 0.5, size - 1, size - 1);
    ctx.fillStyle = '#3df8ff';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, 4, 0, Math.PI * 2);
    ctx.fill();

    for (const enemy of enemies.slice(0, 80)) {
      const dx = Math.max(-1, Math.min(1, (enemy.position.x - player.position.x) / 850));
      const dy = Math.max(-1, Math.min(1, (enemy.position.y - player.position.y) / 850));
      ctx.fillStyle = enemy.isBoss ? '#d8b4fe' : enemy.isElite ? '#fef08a' : enemy.color;
      ctx.beginPath();
      ctx.arc(size / 2 + dx * 54, size / 2 + dy * 54, enemy.isBoss ? 4 : 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
