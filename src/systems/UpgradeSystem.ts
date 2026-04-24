import { upgradeOptions } from '../config/upgradeConfig';
import { weaponConfigs } from '../config/weaponConfig';
import type { Player } from '../entities/Player';
import type { UpgradeId, UpgradeOption, WeaponType } from '../utils/types';
import { weightedPick } from '../utils/random';

export class UpgradeSystem {
  private readonly weaponUpgradeMap: Partial<Record<UpgradeId, WeaponType>> = {
    unlockOrbitShield: 'orbitShield',
    unlockFlameZone: 'flameZone',
    unlockShotgun: 'shotgun',
    unlockLaserBeam: 'laserBeam',
    unlockNova: 'nova',
  };

  rollOptions(player: Player, count = 3, minimumRarity?: UpgradeOption['rarity'][]): UpgradeOption[] {
    const available = upgradeOptions.filter((option) => {
      if (minimumRarity && !minimumRarity.includes(option.rarity)) {
        return false;
      }
      const weaponType = this.weaponUpgradeMap[option.id];
      if (weaponType) {
        return (player.weapons.get(weaponType) ?? 0) < weaponConfigs[weaponType].maxLevel;
      }
      return true;
    });
    const selected: UpgradeOption[] = [];
    const ownedWeaponOptions = available.filter((option) => {
      const weaponType = this.weaponUpgradeMap[option.id];
      return weaponType ? player.weapons.has(weaponType) : false;
    });
    const newWeaponOptions = available.filter((option) => {
      const weaponType = this.weaponUpgradeMap[option.id];
      return weaponType ? !player.weapons.has(weaponType) : false;
    });
    const statOptions = available.filter((option) => !this.weaponUpgradeMap[option.id]);
    const prioritized = [...ownedWeaponOptions, ...statOptions, ...newWeaponOptions];

    while (selected.length < count && selected.length < prioritized.length) {
      const option = weightedPick(prioritized.filter((item) => !selected.includes(item)));
      selected.push(option);
    }
    return selected;
  }

  apply(player: Player, option: UpgradeOption): void {
    switch (option.id) {
      case 'attackPower':
        player.stats.attackPower *= 1.1;
        break;
      case 'attackSpeed':
        player.stats.attackSpeed *= 1.1;
        break;
      case 'moveSpeed':
        player.stats.moveSpeed *= 1.08;
        break;
      case 'maxHp':
        player.stats.maxHp += 20;
        player.heal(20);
        break;
      case 'projectileCount':
        player.stats.projectileCount += 1;
        break;
      case 'unlockOrbitShield':
        player.addWeapon('orbitShield');
        break;
      case 'unlockFlameZone':
        player.addWeapon('flameZone');
        break;
      case 'unlockShotgun':
        player.addWeapon('shotgun');
        break;
      case 'unlockLaserBeam':
        player.addWeapon('laserBeam');
        break;
      case 'unlockNova':
        player.addWeapon('nova');
        break;
      case 'expGain':
        player.stats.expMultiplier *= 1.15;
        break;
    }
  }

  getWeaponTypeForUpgrade(id: UpgradeId): WeaponType | undefined {
    return this.weaponUpgradeMap[id];
  }
}
