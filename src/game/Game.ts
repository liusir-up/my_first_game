import { AchievementPanel } from '../ui/AchievementPanel';
import { AchievementSystem } from '../systems/AchievementSystem';
import { Camera } from './Camera';
import { CharacterMapSelectPanel } from '../ui/CharacterMapSelectPanel';
import { CollisionSystem } from '../systems/CollisionSystem';
import { CollectionPanel } from '../ui/CollectionPanel';
import { CombatSystem } from '../systems/CombatSystem';
import { Enemy } from '../entities/Enemy';
import { EnemySpawnSystem } from '../systems/EnemySpawnSystem';
import { EventBus } from './EventBus';
import { ExpOrb } from '../entities/ExpOrb';
import { GameLoop } from './GameLoop';
import { GameOverPanel } from '../ui/GameOverPanel';
import { HUD } from '../ui/HUD';
import { InputManager } from './InputManager';
import { LevelSystem } from '../systems/LevelSystem';
import { MainMenu } from '../ui/MainMenu';
import { MetaProgressionSystem } from '../systems/MetaProgressionSystem';
import { MetaUpgradePanel } from '../ui/MetaUpgradePanel';
import { Player } from '../entities/Player';
import { Renderer } from './Renderer';
import { SaveManager } from '../storage/SaveManager';
import { SceneManager } from './SceneManager';
import { SettingsPanel } from '../ui/SettingsPanel';
import { SoundManager } from './SoundManager';
import { ToastManager } from '../ui/ToastManager';
import { UpgradePanel } from '../ui/UpgradePanel';
import { UpgradeSystem } from '../systems/UpgradeSystem';
import { getCharacter } from '../registries/CharacterRegistry';
import { getMap } from '../registries/MapRegistry';
import type { CharacterConfig } from '../config/characterConfig';
import type { MapConfig } from '../config/mapConfig';
import type { CharacterId, DamageNumber, RunStats, SaveData } from '../utils/types';
import { randomInt } from '../utils/random';

type GameMode =
  | 'menu'
  | 'selection'
  | 'meta'
  | 'achievements'
  | 'collection'
  | 'settings'
  | 'playing'
  | 'upgrade'
  | 'gameOver';

export class Game {
  private readonly canvasLayer: HTMLDivElement;
  private readonly uiLayer: HTMLDivElement;
  private readonly eventBus = new EventBus();
  private readonly sceneManager = new SceneManager();
  private readonly saveManager = new SaveManager();
  private readonly metaSystem = new MetaProgressionSystem();
  private readonly achievementSystem = new AchievementSystem(this.eventBus);
  private readonly input = new InputManager();
  private readonly camera = new Camera();
  private readonly renderer: Renderer;
  private readonly loop: GameLoop;
  private readonly hud: HUD;
  private readonly mainMenu: MainMenu;
  private readonly selectionPanel: CharacterMapSelectPanel;
  private readonly upgradePanel: UpgradePanel;
  private readonly gameOverPanel: GameOverPanel;
  private readonly metaPanel: MetaUpgradePanel;
  private readonly achievementPanel: AchievementPanel;
  private readonly collectionPanel: CollectionPanel;
  private readonly settingsPanel: SettingsPanel;
  private readonly soundManager = new SoundManager();
  private readonly toastManager: ToastManager;
  private readonly spawnSystem = new EnemySpawnSystem();
  private readonly collisionSystem = new CollisionSystem();
  private readonly levelSystem = new LevelSystem();
  private readonly upgradeSystem = new UpgradeSystem();
  private combatSystem = new CombatSystem();
  private save: SaveData;
  private activeCharacter: CharacterConfig;
  private activeMap: MapConfig;
  private mode: GameMode = 'menu';
  private player: Player | null = null;
  private enemies: Enemy[] = [];
  private orbs: ExpOrb[] = [];
  private damageNumbers: DamageNumber[] = [];
  private hurtFlash = 0;
  private levelFlash = 0;
  private bossMessage = '';
  private bossMessageTimer = 0;
  private combo = 0;
  private comboTimer = 0;
  private damageNumberId = 0;
  private run: RunStats = {
    elapsed: 0,
    kills: 0,
    goldEarned: 0,
    levelReached: 1,
    maxCombo: 0,
  };

  constructor(private readonly root: HTMLElement) {
    this.root.innerHTML = '';
    this.root.className = 'game-root';
    this.canvasLayer = document.createElement('div');
    this.canvasLayer.className = 'canvas-layer';
    this.uiLayer = document.createElement('div');
    this.uiLayer.className = 'ui-layer';
    this.root.append(this.canvasLayer, this.uiLayer);

    this.save = this.saveManager.load();
    this.soundManager.setEnabled(this.save.settings.soundEnabled);
    this.activeCharacter = getCharacter(this.save.selectedCharacterId);
    this.activeMap = getMap(this.save.selectedMapId);
    this.renderer = new Renderer(this.canvasLayer, this.camera);
    this.loop = new GameLoop((delta) => this.frame(delta));
    this.hud = new HUD(this.uiLayer);
    this.mainMenu = new MainMenu(this.uiLayer, {
      onStart: () => this.showSelection(),
      onMeta: () => this.showMeta(),
      onSettings: () => this.showSettings(),
      onAchievements: () => this.showAchievements(),
      onCollection: () => this.showCollection(),
      onReset: () => this.resetSave(),
    });
    this.selectionPanel = new CharacterMapSelectPanel(this.uiLayer, {
      onStart: () => this.startRun(),
      onSelectCharacter: (id) => this.selectCharacter(id),
      onUnlockCharacter: (id) => this.unlockCharacter(id),
      onSelectMap: (id) => this.selectMap(id),
      onBack: () => this.showMenu(),
    });
    this.upgradePanel = new UpgradePanel(this.uiLayer);
    this.gameOverPanel = new GameOverPanel(this.uiLayer, {
      onRetry: () => this.startRun(),
      onMenu: () => this.showMenu(),
    });
    this.metaPanel = new MetaUpgradePanel(this.uiLayer, {
      onBuy: (id) => {
        if (this.metaSystem.buy(id, this.save)) {
          this.saveManager.save(this.save);
          this.metaPanel.render(this.save);
        }
      },
      onBack: () => this.showMenu(),
    });
    this.achievementPanel = new AchievementPanel(this.uiLayer, () => this.showMenu());
    this.collectionPanel = new CollectionPanel(this.uiLayer, () => this.showMenu());
    this.settingsPanel = new SettingsPanel(this.uiLayer, {
      onChange: (settings) => {
        this.save.settings = { ...settings };
        this.soundManager.setEnabled(settings.soundEnabled);
        this.soundManager.play('click');
        this.saveManager.save(this.save);
      },
      onBack: () => this.showMenu(),
    });
    this.toastManager = new ToastManager(this.uiLayer);
    this.registerScenes();
    this.registerEvents();
  }

  boot(): void {
    this.input.attach();
    this.loop.start();
    this.showMenu();
  }

  private frame(delta: number): void {
    if (this.mode === 'playing' && this.player) {
      this.update(delta, this.player);
    }
    this.render();
  }

  private update(delta: number, player: Player): void {
    this.run.elapsed += delta;
    player.update(delta, this.input.getMoveDirection());
    this.camera.follow(player.position, 0.12);
    this.spawnSystem.setLowPerformanceMode(this.save.settings.lowPerformanceMode);
    this.spawnSystem.update(delta, this.run.elapsed, player.position, this.enemies);
    const announcements = this.spawnSystem.consumeAnnouncements();
    if (announcements.length > 0) {
      this.bossMessage = announcements[announcements.length - 1];
      this.bossMessageTimer = 3.2;
      this.eventBus.emit('bossSpawn', { message: this.bossMessage });
    }

    this.enemies.forEach((enemy) => enemy.update(delta, player.position));
    this.combatSystem.update(delta, player, this.enemies);
    if (!this.save.settings.particlesEnabled) {
      this.combatSystem.particles = [];
    }
    this.resolveDeaths(player);

    if (this.collisionSystem.updatePlayerEnemyContacts(player, this.enemies)) {
      this.hurtFlash = 1;
      this.soundManager.play('hurt');
    }
    this.hurtFlash = Math.max(0, this.hurtFlash - delta * 3.4);
    this.levelFlash = Math.max(0, this.levelFlash - delta * 1.8);
    this.bossMessageTimer = Math.max(0, this.bossMessageTimer - delta);
    this.comboTimer = Math.max(0, this.comboTimer - delta);
    if (this.comboTimer <= 0) {
      this.combo = 0;
    }

    const gainedExp = this.collisionSystem.updateOrbPickup(delta, player, this.orbs);
    this.orbs = this.orbs.filter((orb) => !orb.collected);
    if (gainedExp > 0 && this.levelSystem.addExp(player, gainedExp)) {
      this.eventBus.emit('playerLevelUp', { level: player.stats.level, run: this.run });
      this.soundManager.play('levelUp');
      this.openUpgrade();
    }

    this.damageNumbers.forEach((number) => {
      number.life -= delta;
      number.position.y -= delta * 18;
    });
    this.damageNumbers = this.damageNumbers.filter((number) => number.life > 0);
    this.run.levelReached = player.stats.level;
    this.achievementSystem.evaluate(this.save, this.run, player);

    if (!player.stats.alive) {
      this.endRun();
    }
  }

  private render(): void {
    const player = this.player;
    if (!player) {
      this.renderer.render({
        player: new Player(this.save, this.activeCharacter),
        enemies: [],
        orbs: [],
        combat: this.combatSystem,
        elapsed: 0,
        damageNumbers: [],
        hurtFlash: 0,
        levelFlash: 0,
        bossMessage: '',
        map: this.activeMap,
        settings: this.save.settings,
        paused: true,
      });
      return;
    }

    this.renderer.render({
      player,
      enemies: this.enemies,
      orbs: this.orbs,
      combat: this.combatSystem,
      elapsed: this.run.elapsed,
      damageNumbers: this.save.settings.showDamageNumbers ? this.damageNumbers : [],
      hurtFlash: this.hurtFlash,
      levelFlash: this.levelFlash,
      bossMessage: this.bossMessageTimer > 0 ? this.bossMessage : '',
      map: this.activeMap,
      settings: this.save.settings,
      paused: this.mode !== 'playing',
    });
    if (this.mode === 'playing' || this.mode === 'upgrade') {
      this.hud.update(player, this.run, this.enemies);
    }
  }

  private startRun(): void {
    this.mode = 'playing';
    this.hideAllPanels();
    this.hud.show();
    this.activeCharacter = getCharacter(this.save.selectedCharacterId);
    this.activeMap = getMap(this.save.selectedMapId);
    this.spawnSystem.setMap(this.activeMap);
    this.player = new Player(this.save, this.activeCharacter);
    this.camera.position = { ...this.player.position };
    this.enemies = [];
    this.orbs = [];
    this.damageNumbers = [];
    this.combatSystem = new CombatSystem();
    this.run = {
      elapsed: 0,
      kills: 0,
      goldEarned: 0,
      levelReached: 1,
      maxCombo: 0,
    };
  }

  private openUpgrade(highTier = false): void {
    if (!this.player) {
      return;
    }
    this.mode = 'upgrade';
    this.levelFlash = 1;
    if (this.save.settings.particlesEnabled) {
      this.combatSystem.spawnParticleBurst(this.player.position, '#d8b4fe', 34);
    }
    const options = this.upgradeSystem.rollOptions(this.player, 3, highTier ? ['rare', 'epic'] : undefined);
    this.upgradePanel.show(options, (option) => {
      if (!this.player) {
        return;
      }
      this.upgradeSystem.apply(this.player, option);
      this.soundManager.play('click');
      this.eventBus.emit('upgradePicked', { option });
      const weaponType = this.upgradeSystem.getWeaponTypeForUpgrade(option.id);
      if (weaponType && !this.save.unlockedWeapons.includes(weaponType)) {
        this.save.unlockedWeapons.push(weaponType);
      }
      this.saveManager.save(this.save);
      this.upgradePanel.hide();
      this.mode = 'playing';
    });
  }

  private resolveDeaths(player: Player): void {
    const alive: Enemy[] = [];
    for (const enemy of this.enemies) {
      if (enemy.hp > 0) {
        alive.push(enemy);
        continue;
      }
      this.run.kills += 1;
      this.combo += 1;
      this.comboTimer = 2.4;
      this.run.maxCombo = Math.max(this.run.maxCombo, this.combo);
      this.eventBus.emit('enemyDeath', { enemy, run: this.run, player });
      this.orbs.push(new ExpOrb(enemy.position, enemy.exp));
      if (Math.random() <= enemy.goldChance) {
        const gold = Math.ceil(randomInt(enemy.goldMin, enemy.goldMax) * player.stats.goldMultiplier);
        player.stats.gold += gold;
        this.run.goldEarned += gold;
      }
      if (enemy.isBoss) {
        const bossGold = Math.ceil(randomInt(35, 65) * player.stats.goldMultiplier);
        player.stats.gold += bossGold;
        this.run.goldEarned += bossGold;
        for (let i = 0; i < 8; i += 1) {
          this.orbs.push(new ExpOrb({
            x: enemy.position.x + Math.cos((Math.PI * 2 * i) / 8) * 28,
            y: enemy.position.y + Math.sin((Math.PI * 2 * i) / 8) * 28,
          }, Math.floor(enemy.exp * 0.35)));
        }
        this.bossMessage = 'Boss 被击败！选择一项高级强化。';
        this.bossMessageTimer = 3.2;
        this.eventBus.emit('bossDefeated', { run: this.run });
        this.achievementSystem.evaluate(this.save, this.run, player, true);
        this.openUpgrade(true);
      }
      if (!this.save.discoveredEnemies.includes(enemy.type)) {
        this.save.discoveredEnemies.push(enemy.type);
      }
      if (this.save.settings.particlesEnabled) {
        this.combatSystem.spawnParticleBurst(enemy.position, enemy.isBoss ? '#d8b4fe' : enemy.color, enemy.isBoss ? 42 : 12);
      }
      this.damageNumbers.push({
        id: this.damageNumberId++,
        value: enemy.maxHp,
        position: { ...enemy.position },
        life: 0.55,
        maxLife: 0.55,
      });
    }
    this.enemies = alive;
  }

  private endRun(): void {
    this.mode = 'gameOver';
    this.hud.hide();
    this.save.totalGold += this.run.goldEarned;
    this.achievementSystem.evaluate(this.save, this.run, this.player ?? undefined);
    this.saveManager.save(this.save);
    this.gameOverPanel.show(this.run);
  }

  private showMenu(): void {
    this.mode = 'menu';
    this.hideAllPanels();
    this.sceneManager.switchTo('mainMenu');
  }

  private showSelection(): void {
    this.mode = 'selection';
    this.hideAllPanels();
    this.selectionPanel.show(this.save);
  }

  private showMeta(): void {
    this.mode = 'meta';
    this.hideAllPanels();
    this.sceneManager.switchTo('meta');
  }

  private showAchievements(): void {
    this.mode = 'achievements';
    this.hideAllPanels();
    this.sceneManager.switchTo('achievements');
  }

  private showCollection(): void {
    this.mode = 'collection';
    this.hideAllPanels();
    this.sceneManager.switchTo('collection');
  }

  private showSettings(): void {
    this.mode = 'settings';
    this.hideAllPanels();
    this.sceneManager.switchTo('settings');
  }

  private resetSave(): void {
    const confirmed = window.confirm('确定要重置所有永久成长、成就和图鉴记录吗？');
    if (!confirmed) {
      return;
    }
    this.save = this.saveManager.reset();
    this.activeCharacter = getCharacter(this.save.selectedCharacterId);
    this.activeMap = getMap(this.save.selectedMapId);
    this.showMenu();
  }

  private selectCharacter(id: CharacterId): void {
    if (!this.save.unlockedCharacters.includes(id)) {
      return;
    }
    this.save.selectedCharacterId = id;
    this.activeCharacter = getCharacter(id);
    this.saveManager.save(this.save);
    this.selectionPanel.render(this.save);
  }

  private unlockCharacter(id: CharacterId): void {
    const character = getCharacter(id);
    if (this.save.unlockedCharacters.includes(id) || this.save.totalGold < character.unlockCost) {
      return;
    }
    this.save.totalGold -= character.unlockCost;
    this.save.unlockedCharacters.push(id);
    this.save.selectedCharacterId = id;
    this.activeCharacter = character;
    this.saveManager.save(this.save);
    this.toastManager.show(`已解锁角色：${character.name}`, 'success');
    this.selectionPanel.render(this.save);
  }

  private selectMap(id: SaveData['selectedMapId']): void {
    this.save.selectedMapId = id;
    this.activeMap = getMap(id);
    this.saveManager.save(this.save);
    this.selectionPanel.render(this.save);
  }

  private hideAllPanels(): void {
    this.hud.hide();
    this.mainMenu.hide();
    this.selectionPanel.hide();
    this.gameOverPanel.hide();
    this.upgradePanel.hide();
    this.metaPanel.hide();
    this.achievementPanel.hide();
    this.collectionPanel.hide();
    this.settingsPanel.hide();
  }

  private registerEvents(): void {
    this.eventBus.on('bossSpawn', ({ message }) => this.toastManager.show(message, 'danger'));
    this.eventBus.on('achievementUnlocked', ({ name, rewardGold }) => {
      this.toastManager.show(`成就达成：${name}，奖励 ${rewardGold} 金币`, 'success');
      this.saveManager.save(this.save);
    });
  }

  private registerScenes(): void {
    this.sceneManager.register({ id: 'mainMenu', show: () => this.mainMenu.show(this.save), hide: () => this.mainMenu.hide() });
    this.sceneManager.register({ id: 'meta', show: () => this.metaPanel.show(this.save), hide: () => this.metaPanel.hide() });
    this.sceneManager.register({ id: 'achievements', show: () => this.achievementPanel.show(this.save), hide: () => this.achievementPanel.hide() });
    this.sceneManager.register({ id: 'collection', show: () => this.collectionPanel.show(this.save), hide: () => this.collectionPanel.hide() });
    this.sceneManager.register({ id: 'settings', show: () => this.settingsPanel.show(this.save.settings), hide: () => this.settingsPanel.hide() });
  }
}
