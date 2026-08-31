// Level + game registration metadata (consumed by map, parent panel, mastery).
// NOTE: runs inside the engine import chain - read window.MMA directly (no circular import).
const MMA = window.MMA;

export const LEVEL_META = [
  { id: 'L0', order: 0, icon: '🪄', titleKey: 'content.L0.title', subtitleKey: 'content.L0.subtitle', conceptKey: 'content.L0.concept', goalKey: 'content.L0.goal' },
  { id: 'L1', order: 1, icon: '🧩', titleKey: 'content.L1.title', subtitleKey: 'content.L1.subtitle', conceptKey: 'content.L1.concept', goalKey: 'content.L1.goal' },
  { id: 'L2', order: 2, icon: '⚖️', titleKey: 'content.L2.title', subtitleKey: 'content.L2.subtitle', conceptKey: 'content.L2.concept', goalKey: 'content.L2.goal' },
  { id: 'L3', order: 3, icon: '✖️', titleKey: 'content.L3.title', subtitleKey: 'content.L3.subtitle', conceptKey: 'content.L3.concept', goalKey: 'content.L3.goal' },
  { id: 'L4', order: 4, icon: '⏪', titleKey: 'content.L4.title', subtitleKey: 'content.L4.subtitle', conceptKey: 'content.L4.concept', goalKey: 'content.L4.goal' },
  { id: 'L5', order: 5, icon: '🔗', titleKey: 'content.L5.title', subtitleKey: 'content.L5.subtitle', conceptKey: 'content.L5.concept', goalKey: 'content.L5.goal' },
  { id: 'L6', order: 6, icon: '🧹', titleKey: 'content.L6.title', subtitleKey: 'content.L6.subtitle', conceptKey: 'content.L6.concept', goalKey: 'content.L6.goal' },
  { id: 'L7', order: 7, icon: '🏛️', titleKey: 'content.L7.title', subtitleKey: 'content.L7.subtitle', conceptKey: 'content.L7.concept', goalKey: 'content.L7.goal' }
];

export const GAME_META = [
  { id: 'potion', type: 'microgame', titleKey: 'games.potion.title', route: 'game/potion' },
  { id: 'flight', type: 'microgame', titleKey: 'games.flight.title', route: 'game/flight' },
  { id: 'cave', type: 'microgame', titleKey: 'games.cave.title', route: 'game/cave' }
];

export const BOSS_META = { id: 'boss', type: 'boss', titleKey: 'boss.openTitle', route: 'game/boss' };

LEVEL_META.forEach(function (level) { MMA.registerLevel(level); });
GAME_META.forEach(function (game) { MMA.registerGame(game); });
MMA.registerGame(BOSS_META);
