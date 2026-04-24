import { getAllCharacters } from '../registries/CharacterRegistry';
import { getAllMaps } from '../registries/MapRegistry';
import type { CharacterId, MapId, SaveData } from '../utils/types';

export interface CharacterMapSelectActions {
  onStart: () => void;
  onSelectCharacter: (id: CharacterId) => void;
  onUnlockCharacter: (id: CharacterId) => void;
  onSelectMap: (id: MapId) => void;
  onBack: () => void;
}

export class CharacterMapSelectPanel {
  readonly element: HTMLDivElement;

  constructor(host: HTMLElement, private readonly actions: CharacterMapSelectActions) {
    this.element = document.createElement('div');
    this.element.className = 'screen selection-screen hidden';
    host.appendChild(this.element);
    this.element.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      const characterId = target.dataset.character as CharacterId | undefined;
      const unlockId = target.dataset.unlockCharacter as CharacterId | undefined;
      const mapId = target.dataset.map as MapId | undefined;
      if (characterId) this.actions.onSelectCharacter(characterId);
      if (unlockId) this.actions.onUnlockCharacter(unlockId);
      if (mapId) this.actions.onSelectMap(mapId);
      if (target.matches('[data-start-run]')) this.actions.onStart();
      if (target.matches('[data-back]')) this.actions.onBack();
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
    const characters = getAllCharacters();
    const maps = getAllMaps();
    this.element.innerHTML = `
      <div class="selection-layout">
        <div class="selection-header">
          <div>
            <p class="eyebrow">出战准备</p>
            <h2>选择角色与地图</h2>
          </div>
          <strong class="gold-chip">${save.totalGold} 金币</strong>
        </div>
        <div class="selection-section">
          <h3>角色</h3>
          <div class="selection-grid">
            ${characters.map((character) => {
              const unlocked = save.unlockedCharacters.includes(character.id);
              const selected = save.selectedCharacterId === character.id;
              return `
                <article class="select-card ${selected ? 'selected' : ''}">
                  <strong>${character.name}</strong>
                  <span>${character.description}</span>
                  <em>${character.passive}</em>
                  ${
                    unlocked
                      ? `<button ${selected ? 'disabled' : ''} data-character="${character.id}">${selected ? '已选择' : '选择'}</button>`
                      : `<button ${save.totalGold < character.unlockCost ? 'disabled' : ''} data-unlock-character="${character.id}">解锁 ${character.unlockCost} 金币</button>`
                  }
                </article>
              `;
            }).join('')}
          </div>
        </div>
        <div class="selection-section">
          <h3>地图</h3>
          <div class="selection-grid">
            ${maps.map((map) => `
              <article class="select-card ${save.selectedMapId === map.id ? 'selected' : ''}">
                <strong>${map.name}</strong>
                <span>${map.description}</span>
                <button ${save.selectedMapId === map.id ? 'disabled' : ''} data-map="${map.id}">
                  ${save.selectedMapId === map.id ? '已选择' : '选择地图'}
                </button>
              </article>
            `).join('')}
          </div>
        </div>
        <div class="modal-actions">
          <button class="primary" data-start-run>开始战斗</button>
          <button data-back>返回</button>
        </div>
      </div>
    `;
  }
}
