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
        <p class="eyebrow">图鉴</p>
        <h2>敌人与武器</h2>
        <h3>敌人图鉴</h3>
        <div class="list-grid">
          ${enemies.map((enemy) => {
            const seen = save.discoveredEnemies.includes(enemy.type);
            return `
              <article class="list-card ${seen ? 'unlocked' : 'locked'}">
                <strong>${seen ? enemy.name : '未知敌人'}</strong>
                <span>${seen ? `生命值 ${enemy.maxHp}，伤害 ${enemy.damage}` : '在战斗中遭遇后解锁。'}</span>
                <em>${seen ? '已遭遇' : '未解锁'}</em>
              </article>
            `;
          }).join('')}
        </div>
        <h3>武器图鉴</h3>
        <div class="list-grid">
          ${weapons.map((weapon) => {
            const unlocked = save.unlockedWeapons.includes(weapon.type);
            return `
              <article class="list-card ${unlocked ? 'unlocked' : 'locked'}">
                <strong>${unlocked ? `${weapon.icon} ${weapon.name}` : '未知武器'}</strong>
                <span>${unlocked ? `冷却 ${weapon.cooldown}s，射程 ${weapon.range}，最高 ${weapon.maxLevel} 级。` : '解锁或使用后加入图鉴。'}</span>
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
