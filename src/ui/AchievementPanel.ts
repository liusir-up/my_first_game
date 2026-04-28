import { achievementConfigs } from '../config/achievementConfig';
import type { SaveData } from '../utils/types';

export class AchievementPanel {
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
    this.element.innerHTML = `
      <div class="list-panel">
        <p class="eyebrow">战绩</p>
        <h2>战绩档案</h2>
        <div class="list-grid">
          ${achievementConfigs.map((achievement) => {
            const unlocked = save.achievements.includes(achievement.id);
            return `
              <article class="list-card ${unlocked ? 'unlocked' : 'locked'}">
                <strong>${achievement.name}</strong>
                <span>${achievement.description}</span>
                <em>${unlocked ? '已完成' : `奖励 ${achievement.rewardGold} 合金币`}</em>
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
