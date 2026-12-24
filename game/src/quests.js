// The quest chain that pulls the player across the whole island: town → falls → spire →
// ruins → peak. Each leg names a landmark, so the gold route always teaches the map.
import { LANDMARKS } from './worldgen.js';

const byId = (id) => LANDMARKS.find((l) => l.id === id);

export const QUESTS = [
  { title: 'The Darkened Sun', task: 'Speak with Mayor Brin in Port Lumen', target: byId('port'), reward: 'Wind-cart unlocked' },
  { title: 'Song of the Falls', task: 'Reach Mirrormere Falls', target: byId('falls'), reward: '+1 heart' },
  { title: 'Climb the Hollow Sun', task: 'Reach the Hollow Sun Spire', target: byId('spire'), reward: 'Sun shard sense' },
  { title: 'The Sunken Crown', task: 'Search the Sunken Crown Ruins', target: byId('ruins'), reward: 'Boost sail' },
  { title: 'Heart of Frostmere', task: 'Summit Frostmere Peak and relight the sun', target: byId('frost'), reward: 'Dawn restored' },
];

/** Advance the chain when the player stands at the current target; returns a toast or null. */
export function checkQuestProgress(state) {
  const quest = QUESTS[state.questIndex];
  if (!quest) return null;
  const d = Math.hypot(state.player.x - quest.target.x, state.player.y - quest.target.y);
  if (d > 130) return null;
  state.questIndex += 1;
  state.hearts = Math.min(5, state.hearts + (state.questIndex === 2 ? 1 : 0));
  if (state.questIndex >= QUESTS.length) {
    state.won = true;
    return '☀ DAWN RESTORED — the Hollow Sun burns again over Auralis!';
  }
  return `Quest complete: ${quest.title} — ${quest.reward}. Next: ${QUESTS[state.questIndex].task}`;
}

export function currentQuest(state) {
  return QUESTS[Math.min(state.questIndex, QUESTS.length - 1)];
}
