import { weaponIconAssets } from '../assets/gameAssets';
import { weaponConfigs } from '../config/weaponConfig';
import { getAllEnemyConfigs } from '../registries/EnemyRegistry';
import type { SaveData } from '../utils/types';

export class CollectionPanel {
  readonly element: HTMLDivElement;

  constructor(host: HTMLElement, private readonly onBack: () => void) {
    this.element = document.createElement('div');
    this.element.className = 'screen list-screen hidden';
    host.appendChild(this.element);
    this.element.addEventListener('click', (event) => {
      if ((event.target as HTMLElement).matches('[data-back]')) {
        this.onBack();
      }
    });
  }

  show(save: SaveData): void {
    const enemies = getAllEnemyConfigs();
    const weapons = Object.values(weaponConfigs);
    this.element.innerHTML = `
      <div class="list-panel">
        <p class="eyebrow">资料库</p>
        <h2>敌机与武器模块</h2>
        <h3>敌机档案</h3>
        <div class="list-grid">
          ${enemies.map((enemy) => {
            const seen = save.discoveredEnemies.includes(enemy.type);
            return `
              <article class="list-card ${seen ? 'unlocked' : 'locked'}">
                <strong>${seen ? enemy.name : '未知信号'}</strong>
                <span>${seen ? `装甲 ${enemy.maxHp}，碰撞伤害 ${enemy.damage}` : '在战区中遭遇后解锁。'}</span>
                <em>${seen ? '已记录' : '未识别'}</em>
              </article>
            `;
          }).join('')}
        </div>
        <h3>武器模块</h3>
        <div class="list-grid">
          ${weapons.map((weapon) => {
            const unlocked = save.unlockedWeapons.includes(weapon.type);
            return `
              <article class="list-card ${unlocked ? 'unlocked' : 'locked'}">
                <strong>
                  ${unlocked ? `<img class="list-icon" src="${weaponIconAssets[weapon.type]}" alt="" />${weapon.name}` : '未知模块'}
                </strong>
                <span>${unlocked ? `冷却 ${weapon.cooldown}s，射程 ${weapon.range}，最高 ${weapon.maxLevel} 级。` : '解锁或使用后加入资料库。'}</span>
                <em>${unlocked ? '已解锁' : '未解锁'}</em>
              </article>
            `;
          }).join('')}
        </div>
        <button data-back>返回</button>
      </div>
    `;
    this.element.classList.remove('hidden');
  }

  hide(): void {
    this.element.classList.add('hidden');
  }
}
