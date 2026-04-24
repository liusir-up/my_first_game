export const randomRange = (min: number, max: number): number => Math.random() * (max - min) + min;

export const randomInt = (min: number, max: number): number =>
  Math.floor(randomRange(min, max + 1));

export const pickOne = <T>(items: T[]): T => {
  if (items.length === 0) {
    throw new Error('Cannot pick from an empty array.');
  }
  return items[Math.floor(Math.random() * items.length)];
};

export const weightedPick = <T extends { weight: number }>(items: T[]): T => {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * total;

  for (const item of items) {
    roll -= item.weight;
    if (roll <= 0) {
      return item;
    }
  }

  return items[items.length - 1];
};
