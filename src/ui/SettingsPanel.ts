import type { GameSettings } from '../utils/types';

export interface SettingsActions {
  onChange: (settings: GameSettings) => void;
  onBack: () => void;
}

export class SettingsPanel {
  readonly element: HTMLDivElement;
  private settings: GameSettings | null = null;

  constructor(host: HTMLElement, private readonly actions: SettingsActions) {
    this.element = document.createElement('div');
    this.element.className = 'screen settings-screen hidden';
    host.appendChild(this.element);
    this.element.addEventListener('change', (event) => {
      const target = event.target as HTMLInputElement;
      if (!this.settings) return;
      if (target.name === 'soundEnabled') this.settings.soundEnabled = target.checked;
      if (target.name === 'showDamageNumbers') this.settings.showDamageNumbers = target.checked;
      if (target.name === 'particlesEnabled') this.settings.particlesEnabled = target.checked;
      if (target.name === 'lowPerformanceMode') this.settings.lowPerformanceMode = target.checked;
      if (target.name === 'quality') this.settings.quality = target.checked ? 'low' : 'high';
      this.actions.onChange({ ...this.settings });
      this.render(this.settings);
    });
    this.element.addEventListener('click', (event) => {
      if ((event.target as HTMLElement).matches('[data-back]')) this.actions.onBack();
    });
  }

  show(settings: GameSettings): void {
    this.settings = { ...settings };
    this.render(this.settings);
    this.element.classList.remove('hidden');
  }

  hide(): void {
    this.element.classList.add('hidden');
  }

  private render(settings: GameSettings): void {
    this.element.innerHTML = `
      <div class="list-panel settings-panel">
        <p class="eyebrow">系统设置</p>
        <h2>作战设置</h2>
        <label><span>音效开关</span><input type="checkbox" name="soundEnabled" ${settings.soundEnabled ? 'checked' : ''}></label>
        <label><span>显示伤害数字</span><input type="checkbox" name="showDamageNumbers" ${settings.showDamageNumbers ? 'checked' : ''}></label>
        <label><span>粒子特效</span><input type="checkbox" name="particlesEnabled" ${settings.particlesEnabled ? 'checked' : ''}></label>
        <label><span>低性能模式（减少敌机和粒子）</span><input type="checkbox" name="lowPerformanceMode" ${settings.lowPerformanceMode ? 'checked' : ''}></label>
        <label><span>低画质（减少背景星尘和发光）</span><input type="checkbox" name="quality" ${settings.quality === 'low' ? 'checked' : ''}></label>
        <button data-back>返回</button>
      </div>
    `;
  }
}
