import { uiAssets } from '../assets/gameAssets';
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
        <img class="title-decoration" src="${uiAssets.titleDecoration}" alt="" />
        <p class="eyebrow">自动火力空战生存</p>
        <h1>星穹突击队</h1>
        <p class="subtitle">驾驶战机穿越无人机群，回收数据芯片与合金币，把每次出击转化为机库改装。</p>
      </div>
      <div class="menu-actions">
        <button class="primary" data-start>出击准备</button>
        <button data-meta>机库改装</button>
        <button data-settings>系统设置</button>
        <button data-achievements>战绩</button>
        <button data-collection>资料库</button>
        <button data-reset>重置档案</button>
      </div>
      <div class="control-card">
        <img class="panel-frame" src="${uiAssets.techPanelFrame}" alt="" />
        <strong>飞行控制</strong>
        <span>使用 WASD 或方向键移动。武器系统会自动锁定并攻击附近敌机。</span>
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
