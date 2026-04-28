export type SceneId =
  | 'mainMenu'
  | 'game'
  | 'meta'
  | 'achievements'
  | 'collection'
  | 'settings'
  | 'gameOver'
  | 'upgrade';

export interface Scene {
  id: SceneId;
  show(): void;
  hide(): void;
}

export class SceneManager {
  private readonly scenes = new Map<SceneId, Scene>();
  private activeScene: SceneId | null = null;

  register(scene: Scene): void {
    this.scenes.set(scene.id, scene);
  }

  switchTo(id: SceneId): void {
    if (this.activeScene === id) {
      this.scenes.get(id)?.show();
      return;
    }
    if (this.activeScene) {
      this.scenes.get(this.activeScene)?.hide();
    }
    this.activeScene = id;
    this.scenes.get(id)?.show();
  }

  hide(id: SceneId): void {
    this.scenes.get(id)?.hide();
    if (this.activeScene === id) {
      this.activeScene = null;
    }
  }
}
