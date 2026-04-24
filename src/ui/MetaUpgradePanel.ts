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
          <p class="eyebrow">永久成长</p>
          <h2>强化核心</h2>
        </div>
        <strong class="gold-chip">${save.totalGold} 金币</strong>
      </div>
      <div class="meta-list">
        ${metaUpgradeConfigs
          .map((config) => {
            const level = save.meta[config.id];
            const cost = this.metaSystem.getCost(config.id, save);
            const disabled = level >= config.maxLevel || save.totalGold < cost;
            return `
              <div class="meta-item">
                <div>
                  <strong>${config.name}</strong>
                  <span>${config.description}</span>
                </div>
                <span>等级 ${level}/${config.maxLevel}</span>
                <button ${disabled ? 'disabled' : ''} data-buy="${config.id}">
                  ${level >= config.maxLevel ? '已满级' : `${cost} 金币`}
                </button>
              </div>
            `;
          })
          .join('')}
      </div>
      <button data-back>返回</button>
    `;
  }
}
