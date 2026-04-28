import { weaponIconAssets } from '../assets/gameAssets';
import type { UpgradeOption } from '../utils/types';
import type { UpgradeId, WeaponType } from '../utils/types';

const upgradeIconMap: Partial<Record<UpgradeId, WeaponType>> = {
  projectileCount: 'magicMissile',
  unlockOrbitShield: 'orbitShield',
  unlockFlameZone: 'flameZone',
  unlockShotgun: 'shotgun',
  unlockLaserBeam: 'laserBeam',
  unlockNova: 'nova',
};

export class UpgradePanel {
  readonly element: HTMLDivElement;
  private onPick: (option: UpgradeOption) => void = () => undefined;
  private readonly rarityLabels: Record<UpgradeOption['rarity'], string> = {
    common: '标准',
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
        <p class="eyebrow">系统升级</p>
        <h2>选择一项舰载强化</h2>
        <div class="upgrade-grid"></div>
      </div>
    `;
    const grid = this.element.querySelector<HTMLDivElement>('.upgrade-grid')!;
    options.forEach((option) => {
      const button = document.createElement('button');
      const iconType = upgradeIconMap[option.id];
      button.className = `upgrade-card ${option.rarity}`;
      button.innerHTML = `
        ${iconType ? `<img class="upgrade-icon" src="${weaponIconAssets[iconType]}" alt="" />` : ''}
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
