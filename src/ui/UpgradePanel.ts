import type { UpgradeOption } from '../utils/types';

export class UpgradePanel {
  readonly element: HTMLDivElement;
  private onPick: (option: UpgradeOption) => void = () => undefined;
  private readonly rarityLabels: Record<UpgradeOption['rarity'], string> = {
    common: '普通',
    rare: '稀有',
    epic: '史诗',
  };

  constructor(host: HTMLElement) {
    this.element = document.createElement('div');
    this.element.className = 'modal hidden';
    host.appendChild(this.element);
  }

  show(options: UpgradeOption[], onPick: (option: UpgradeOption) => void): void {
    this.onPick = onPick;
    this.element.innerHTML = `
      <div class="modal-panel upgrade-panel">
        <p class="eyebrow">等级提升</p>
        <h2>选择一项强化</h2>
        <div class="upgrade-grid"></div>
      </div>
    `;
    const grid = this.element.querySelector<HTMLDivElement>('.upgrade-grid')!;
    options.forEach((option) => {
      const button = document.createElement('button');
      button.className = `upgrade-card ${option.rarity}`;
      button.innerHTML = `
        <span class="rarity">${this.rarityLabels[option.rarity]}</span>
        <strong>${option.name}</strong>
        <span>${option.description}</span>
      `;
      button.addEventListener('click', () => this.onPick(option), { once: true });
      grid.appendChild(button);
    });
    this.element.classList.remove('hidden');
  }

  hide(): void {
    this.element.classList.add('hidden');
  }
}
