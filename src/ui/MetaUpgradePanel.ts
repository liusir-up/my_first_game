import { metaUpgradeConfigs } from '../config/gameBalance';
import { MetaProgressionSystem } from '../systems/MetaProgressionSystem';
import type { MetaUpgradeId, SaveData } from '../utils/types';

export interface MetaPanelActions {
  onBuy: (id: MetaUpgradeId) => void;
  onBack: () => void;
}

export class MetaUpgradePanel {
  readonly element: HTMLDivElement;
  private readonly metaSystem = new MetaProgressionSystem();

  constructor(host: HTMLElement, private readonly actions: MetaPanelActions) {
    this.element = document.createElement('div');
    this.element.className = 'screen meta-screen hidden';
    host.appendChild(this.element);
    this.element.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      const id = target.dataset.buy as MetaUpgradeId | undefined;
      if (id) {
        this.actions.onBuy(id);
      }
      if (target.matches('[data-back]')) {
        this.actions.onBack();
      }
    });
  }

  show(save: SaveData): void {
    this.render(save);
    this.element.classList.remove('hidden');
  }

  hide(): void {
    this.element.classList.add('hidden');
  }

  render(save: SaveData): void {
    this.element.innerHTML = `
      <div class="meta-header">
        <div>
          <p class="eyebrow">机库改装</p>
          <h2>永久舰载模块</h2>
        </div>
        <div class="meta-header-actions">
          <strong class="gold-chip">${save.totalGold} 合金币</strong>
          <button data-back>返回</button>
        </div>
      </div>
      <div class="meta-list">
        ${metaUpgradeConfigs
          .map((config) => {
            const level = save.meta[config.id];
            const cost = this.metaSystem.getCost(config.id, save);
            const disabled = level >= config.maxLevel || save.totalGold < cost;
            const levelDots = Array.from({ length: config.maxLevel }, (_, index) =>
              `<i class="${index < level ? 'filled' : ''}"></i>`
            ).join('');
            return `
              <div class="meta-item">
                <div class="meta-copy">
                  <strong>${config.name}</strong>
                  <span>${config.description}</span>
                </div>
                <div class="meta-progress" aria-label="等级 ${level}/${config.maxLevel}">
                  <span>等级 ${level}/${config.maxLevel}</span>
                  <div class="meta-dots">${levelDots}</div>
                </div>
                <button ${disabled ? 'disabled' : ''} data-buy="${config.id}">
                  ${level >= config.maxLevel ? '已满级' : `${cost} 合金币`}
                </button>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }
}
