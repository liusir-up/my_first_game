import type { RunStats } from '../utils/types';
import { formatTime } from '../utils/math';

export interface GameOverActions {
  onRetry: () => void;
  onMenu: () => void;
}

export class GameOverPanel {
  readonly element: HTMLDivElement;

  constructor(host: HTMLElement, actions: GameOverActions) {
    this.element = document.createElement('div');
    this.element.className = 'modal hidden';
    host.appendChild(this.element);
    this.element.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      if (target.matches('[data-retry]')) {
        actions.onRetry();
      }
      if (target.matches('[data-menu]')) {
        actions.onMenu();
      }
    });
  }

  show(run: RunStats): void {
    this.element.innerHTML = `
      <div class="modal-panel game-over-panel">
        <p class="eyebrow danger">出击结束</p>
        <h2>战机失联</h2>
        <div class="result-grid">
          <span>作战时间<strong>${formatTime(run.elapsed)}</strong></span>
          <span>击坠数<strong>${run.kills}</strong></span>
          <span>最高连锁<strong>${run.maxCombo}</strong></span>
          <span>回收合金币<strong>${run.goldEarned}</strong></span>
          <span>系统等级<strong>${run.levelReached}</strong></span>
        </div>
        <div class="modal-actions">
          <button class="primary" data-retry>再次出击</button>
          <button data-menu>返回主菜单</button>
        </div>
      </div>
    `;
    this.element.classList.remove('hidden');
  }

  hide(): void {
    this.element.classList.add('hidden');
  }
}
