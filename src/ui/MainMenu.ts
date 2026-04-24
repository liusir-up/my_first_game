import type { SaveData } from '../utils/types';

export interface MainMenuActions {
  onStart: () => void;
  onMeta: () => void;
  onSettings: () => void;
  onAchievements: () => void;
  onCollection: () => void;
  onReset: () => void;
}

export class MainMenu {
  readonly element: HTMLDivElement;

  constructor(host: HTMLElement, actions: MainMenuActions) {
    this.element = document.createElement('div');
    this.element.className = 'screen main-menu';
    this.element.innerHTML = `
      <div class="title-stack">
        <p class="eyebrow">霓虹 Roguelite 生存</p>
        <h1>Survivor Arena</h1>
        <p class="subtitle">移动、求生、升级，并把每一次失败都转化为永久成长。</p>
      </div>
      <div class="menu-actions">
        <button class="primary" data-start>开始游戏</button>
        <button data-meta>永久强化</button>
        <button data-settings>设置（预留）</button>
        <button data-achievements>成就</button>
        <button data-collection>图鉴</button>
        <button data-reset>重置存档</button>
      </div>
      <div class="control-card">
        <strong>操作说明</strong>
        <span>使用 WASD 或方向键移动。武器会自动攻击附近的敌人。</span>
      </div>
    `;
    this.element.querySelector<HTMLButtonElement>('[data-start]')!.addEventListener('click', actions.onStart);
    this.element.querySelector<HTMLButtonElement>('[data-meta]')!.addEventListener('click', actions.onMeta);
    this.element.querySelector<HTMLButtonElement>('[data-settings]')!.addEventListener('click', actions.onSettings);
    this.element.querySelector<HTMLButtonElement>('[data-achievements]')!.addEventListener('click', actions.onAchievements);
    this.element.querySelector<HTMLButtonElement>('[data-collection]')!.addEventListener('click', actions.onCollection);
    this.element.querySelector<HTMLButtonElement>('[data-reset]')!.addEventListener('click', actions.onReset);
    host.appendChild(this.element);
  }

  show(save: SaveData): void {
    this.element.classList.remove('hidden');
    this.element.dataset.gold = save.totalGold.toString();
  }

  hide(): void {
    this.element.classList.add('hidden');
  }
}
