export const WEAPONS = {
  pistol: { name: 'Service Pistol', rate: .34, damage: 23, speed: 850, ammo: Infinity, cost: 0, color: '#ffe289' },
  shotgun: { name: 'Street Sweeper', rate: .78, damage: 18, speed: 710, ammo: 28, cost: 90, color: '#ffad69' },
  rifle: { name: 'Assault Rifle', rate: .105, damage: 12, speed: 1050, ammo: 140, cost: 130, color: '#a8f5d5' },
  rocket: { name: 'Rocket Launcher', rate: 1.15, damage: 84, speed: 490, ammo: 12, cost: 190, color: '#ff775c' }
};

export const MUSIC_WEAPON_NAMES = { pistol: 'Key Notes', shotgun: 'Chord Burst', rifle: 'Rapid Rhythm', rocket: 'Bass Drop' };

export const DIFFICULTIES = {
  easy: { name:'Easy', hp:.75, damage:.65, speed:.85, spawn:.8 },
  medium: { name:'Medium', hp:1, damage:1, speed:1, spawn:1 },
  hard: { name:'Hard', hp:1.35, damage:1.4, speed:1.18, spawn:1.2 }
};

export const ENEMIES = {
  normal: { hp: 58, speed: 52, damage: 8, points: 35, badge: 2, size: 24, color: '#95bf7a' },
  runner: { hp: 34, speed: 110, damage: 7, points: 50, badge: 3, size: 20, color: '#d7cc71' },
  tank: { hp: 210, speed: 31, damage: 18, points: 130, badge: 8, size: 32, color: '#809c70' },
  special: { hp: 88, speed: 44, damage: 10, points: 85, badge: 5, size: 24, color: '#a8a4d8' },
  brute28: { hp: 330, speed: 38, damage: 24, points: 220, badge: 13, size: 38, color: '#c89570' },
  brute27: { hp: 230, speed: 61, damage: 17, points: 175, badge: 10, size: 33, color: '#d09a74' },
  ebike: { hp: 145, speed: 92, damage: 12, points: 125, badge: 8, size: 51, color: '#e577c6' },
  boss: { hp: 1250, speed: 36, damage: 22, points: 1500, badge: 100, size: 55, color: '#bb87b8' }
};

export const LEVELS = [
  { name: 'Barangay Outbreak', place: 'A quiet street. One very loud outbreak.', objective: 'CLEAR THE BARANGAY', quips: ['OFFICER DAN: No zombies in the loading zone!', 'OFFICER DAN: The line starts behind me!', 'OFFICER DAN: Last call for the living!'], waves: 3, length: 2600, sky: ['#ffc274', '#d97966'], night: false },
  { name: 'City Under Siege', place: 'The boulevard belongs to the living.', objective: 'RECLAIM THE CITY', quips: ['OFFICER DAN: This traffic is getting ridiculous!', 'OFFICER DAN: Even the jeepney brought backup!', 'OFFICER DAN: Clear the road, people!', 'OFFICER DAN: One more block to safety!'], waves: 4, length: 3300, sky: ['#79a8b5', '#425d79'], night: false },
  { name: 'Final Showdown', place: 'The Zombie King is waiting downtown.', objective: 'DEFEAT THE ZOMBIE KING', quips: ['OFFICER DAN: Night shift again?', 'OFFICER DAN: Your crown is a parking violation.', 'OFFICER DAN: The street stays open!', 'OFFICER DAN: No royal exemptions!', 'OFFICER DAN: Time to issue the final ticket!'], waves: 5, length: 3900, sky: ['#223a65', '#151c38'], night: true }
];

export const DEFAULT_SAVE = {
  badges: 0, completed: 0, highScore: 0, bestTime: 0, hero: 'officer',
  unlocked: ['pistol', 'shotgun'], damage: 0, health: 0, fireRate: 0, ally: true,
  settings: { sound: true, music: true, volume: .55, controls: 'standard', difficulty: 'medium' }
};

export function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem('dzm-save') || '{}');
    const unlocked = Array.isArray(raw.unlocked) ? raw.unlocked : [];
    return { ...DEFAULT_SAVE, ...raw, ally: true, hero: raw.hero === 'justin' ? 'justin' : 'officer', settings: { ...DEFAULT_SAVE.settings, ...raw.settings, difficulty: Object.hasOwn(DIFFICULTIES,raw.settings?.difficulty) ? raw.settings.difficulty : 'medium' }, unlocked: [...new Set(['pistol', 'shotgun', ...unlocked])] };
  } catch { return { ...DEFAULT_SAVE, settings: { ...DEFAULT_SAVE.settings }, unlocked: ['pistol', 'shotgun'] }; }
}

export function persistSave(value) {
  try { localStorage.setItem('dzm-save', JSON.stringify(value)); } catch { /* private browsing */ }
}
