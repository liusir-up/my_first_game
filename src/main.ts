import { Game } from './game/Game';
import { registerDefaultCharacters } from './registries/CharacterRegistry';
import { registerDefaultEnemies } from './registries/EnemyRegistry';
import { registerDefaultMaps } from './registries/MapRegistry';
import { registerDefaultWeapons } from './weapons/registerWeapons';
import './styles/style.css';

const root = document.querySelector<HTMLDivElement>('#app');

if (!root) {
  throw new Error('App root was not found.');
}

registerDefaultWeapons();
registerDefaultEnemies();
registerDefaultCharacters();
registerDefaultMaps();

const game = new Game(root);
game.boot();
