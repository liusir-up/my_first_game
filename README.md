# Survivor Arena

`Survivor Arena` 是一个基于 `Vite + TypeScript + Canvas 2D` 的浏览器 Roguelite 生存类游戏项目。项目当前已完成到第三阶段，具备完整游戏原型雏形：玩家移动、敌人追击、自动武器、升级三选一、Boss、局外成长、多角色、多地图、成就、图鉴、设置、本地存档和基础产品级 UI。

本项目目标不是一次性 Demo，而是一个可以长期迭代、继续商业化扩展的 Web 小游戏工程。

## 技术栈

- Vite
- TypeScript
- Canvas 2D
- 原生 DOM UI
- requestAnimationFrame 游戏主循环
- localStorage 本地存档
- 无后端依赖

## 安装与运行

安装依赖：

```bash
npm install
```

启动开发服务器：

```bash
npm run dev
```

默认访问地址：

```text
http://localhost:5173/
```

生产构建：

```bash
npm run build
```

## 打包到另一台电脑游玩

### 方式一：带源码继续开发

适合你想在另一台电脑上继续改代码。

1. 复制整个项目文件夹：

```text
C:\Code\test-project-game
```

2. 在新电脑安装 Node.js。

3. 进入项目目录后执行：

```bash
npm install
npm run dev
```

4. 打开浏览器访问：

```text
http://localhost:5173/
```

### 方式二：只打包成可玩的静态网页

适合只想玩游戏，不需要改代码。

1. 在当前电脑执行：

```bash
npm run build
```

2. 复制生成的 `dist/` 文件夹到新电脑。

3. 在新电脑用静态服务器启动：

```bash
npx serve dist
```

或：

```bash
npx http-server dist
```

4. 打开命令行输出的本地地址即可游玩。

注意：游戏存档使用 `localStorage`，存档和浏览器、访问域名绑定。复制 `dist/` 到新电脑后默认会是新存档。后续可以增加“导出存档 / 导入存档”功能来迁移进度。

## 项目结构

```text
src/
  main.ts
  config/
    achievementConfig.ts
    characterConfig.ts
    enemyConfig.ts
    gameBalance.ts
    mapConfig.ts
    playerConfig.ts
    upgradeConfig.ts
    weaponConfig.ts
  entities/
    Enemy.ts
    ExpOrb.ts
    FlameZone.ts
    Player.ts
    Projectile.ts
  game/
    Camera.ts
    EventBus.ts
    Game.ts
    GameLoop.ts
    InputManager.ts
    Renderer.ts
    SceneManager.ts
  registries/
    CharacterRegistry.ts
    EnemyRegistry.ts
    MapRegistry.ts
  storage/
    SaveManager.ts
  styles/
    style.css
  systems/
    AchievementSystem.ts
    CollisionSystem.ts
    CombatSystem.ts
    EnemySpawnSystem.ts
    LevelSystem.ts
    MetaProgressionSystem.ts
    UpgradeSystem.ts
  ui/
    AchievementPanel.ts
    CharacterMapSelectPanel.ts
    CollectionPanel.ts
    GameOverPanel.ts
    HUD.ts
    MainMenu.ts
    MetaUpgradePanel.ts
    SettingsPanel.ts
    ToastManager.ts
    UpgradePanel.ts
  utils/
    math.ts
    random.ts
    types.ts
  weapons/
    Weapon.ts
    WeaponRegistry.ts
    registerWeapons.ts
    MagicMissileWeapon.ts
    OrbitShieldWeapon.ts
    FlameZoneWeapon.ts
    ShotgunWeapon.ts
    LaserBeamWeapon.ts
    NovaWeapon.ts
```

## 当前已实现功能

### 核心战斗

- WASD 或方向键移动。
- 敌人从玩家周围生成并追击玩家。
- 玩家自动攻击。
- 击杀敌人掉落经验球。
- 经验球靠近玩家后会吸附。
- 升级时暂停并弹出 3 个升级选项。
- 死亡后进入结算界面。
- 本局金币进入局外永久强化系统。

### 武器系统

武器已改造成注册式架构：

- `Weapon` 统一接口：`update()`、`attack()`、`levelUp()`
- `WeaponRegistry` 负责注册和创建武器。
- `CombatSystem` 只负责同步玩家拥有的武器和维护战斗对象。

当前武器：

- 魔法飞弹
- 旋转护盾
- 火焰区域
- 散射射击
- 激光射线
- 环形爆炸

### Boss 与精英怪

- 每 60 秒生成 Boss。
- Boss 拥有高血量、冲撞、范围脉冲和低血量狂暴。
- 击败 Boss 掉落大量经验和金币。
- 击败 Boss 后强制触发一次稀有或史诗升级。
- 后期会出现精英怪，属性和奖励更高。

### 多角色系统

当前角色：

- 战士：高血量、高攻击，移动较慢。
- 游侠：高攻速、高移速，血量较低。
- 法师：范围伤害更强，初始带火焰区域。

角色配置位于：

```text
src/config/characterConfig.ts
```

角色注册位于：

```text
src/registries/CharacterRegistry.ts
```

### 多地图系统

当前地图：

- 荧光森林：普通敌人更多，生成速度更快。
- 霓虹废土：敌人血量更高，Boss 更强。

地图配置位于：

```text
src/config/mapConfig.ts
```

地图注册位于：

```text
src/registries/MapRegistry.ts
```

### 成就系统

当前成就：

- 存活 3 分钟
- 击杀 100 个敌人
- 击败第一个 Boss
- 升到 10 级
- 单局获得 500 金币

成就配置位于：

```text
src/config/achievementConfig.ts
```

成就逻辑位于：

```text
src/systems/AchievementSystem.ts
```

### 图鉴系统

图鉴包含：

- 敌人图鉴
- 武器图鉴

解锁数据保存在 `localStorage`：

```text
discoveredEnemies
unlockedWeapons
```

### 设置系统

设置项：

- 音效开关（预留）
- 显示伤害数字
- 粒子效果
- 低性能模式
- 低画质

设置会写入 `localStorage`。

## 架构说明

### EventBus

事件总线位于：

```text
src/game/EventBus.ts
```

当前支持的关键事件包括：

- `enemyDeath`
- `playerLevelUp`
- `bossSpawn`
- `bossDefeated`
- `achievementUnlocked`
- `toast`
- `upgradePicked`

后续新增系统应优先通过事件通信，减少系统之间的直接耦合。

### SceneManager

场景管理位于：

```text
src/game/SceneManager.ts
```

当前用于管理主菜单、局外强化、成就、图鉴和设置界面。战斗主循环仍由 `Game.ts` 管理，后续可以继续拆成独立 `GameScene`。

### 注册机制

当前已有：

- `WeaponRegistry`
- `EnemyRegistry`
- `CharacterRegistry`
- `MapRegistry`

默认内容统一在 `src/main.ts` 注册。

## 如何扩展

### 新增武器

1. 在 `src/utils/types.ts` 扩展 `WeaponType`。
2. 在 `src/config/weaponConfig.ts` 添加武器配置。
3. 在 `src/weapons/` 新建武器类，继承 `BaseWeapon`。
4. 在 `src/weapons/registerWeapons.ts` 注册。
5. 在 `src/config/upgradeConfig.ts` 添加解锁或升级选项。

### 新增敌人

1. 在 `src/utils/types.ts` 扩展 `EnemyType`。
2. 在 `src/config/enemyConfig.ts` 添加敌人配置。
3. 在 `src/registries/EnemyRegistry.ts` 注册。
4. 如需特殊行为，可在 `Enemy.ts` 中扩展，或后续拆出独立行为系统。

### 新增角色

1. 在 `src/utils/types.ts` 扩展 `CharacterId`。
2. 在 `src/config/characterConfig.ts` 添加角色配置。
3. 角色会通过 `CharacterRegistry` 自动进入角色选择界面。

### 新增地图

1. 在 `src/utils/types.ts` 扩展 `MapId`。
2. 在 `src/config/mapConfig.ts` 添加地图配置。
3. 地图会通过 `MapRegistry` 自动进入地图选择界面。

### 新增成就

1. 在 `src/config/achievementConfig.ts` 添加成就配置。
2. 在 `src/systems/AchievementSystem.ts` 添加判定逻辑。
3. 达成后会通过 Toast 提示，并写入存档。

## 存档说明

存档管理位于：

```text
src/storage/SaveManager.ts
```

当前存储内容：

- 总金币
- 永久强化等级
- 已发现敌人
- 已解锁武器
- 已解锁角色
- 当前选择角色
- 当前选择地图
- 已完成成就
- 设置项

## 性能建议

后续建议优先实现：

- 敌人、子弹、粒子、经验球对象池。
- 空间分区碰撞检测，降低大量敌人时的检测成本。
- 低性能模式下进一步降低粒子、敌人上限和特效绘制。
- 将地图难度曲线外置为 JSON，方便调参。
- 将 `Game.ts` 中战斗流程继续拆成 `GameScene`。
- 增加自动化测试脚本，覆盖主菜单、角色选择、地图选择、设置、开始战斗等流程。

## 验证

当前项目已通过：

```bash
npm run build
```

并完成基础浏览器烟测：

- 主菜单可显示。
- 角色和地图选择可打开。
- 成就、图鉴、设置可打开。
- 点击开始后进入战斗。
- HUD 正常显示。
- Canvas 画面非空。

