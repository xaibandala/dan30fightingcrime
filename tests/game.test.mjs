import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.Image = class { constructor() { this.complete = false; this.naturalWidth = 0; } };
globalThis.ResizeObserver = class { observe() {} disconnect() {} };
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.window = { devicePixelRatio: 1 };

const { GameEngine } = await import('../src/engine.js');
const { DEFAULT_SAVE, loadSave } = await import('../src/data.js');

function game(mode = 'story', level = 0, hero = 'officer', difficulty = 'medium') {
  let result;
  const canvas = { getContext: () => ({ setTransform() {} }), getBoundingClientRect: () => ({ width: 960, height: 540 }) };
  const save = structuredClone(DEFAULT_SAVE);
  save.hero = hero;
  save.settings.difficulty = difficulty;
  const engine = new GameEngine(canvas, {
    mode, level, save, onHud() {}, onSave() {}, onFinish(value) { result = value; }
  });
  return { engine, result: () => result };
}

test('a pistol projectile damages an approaching zombie', () => {
  const { engine } = game();
  engine.spawnLeft = 0;
  engine.spawnEnemy('normal');
  const zombie = engine.enemies[0];
  zombie.x = 400;
  zombie.attack = 3;
  const hp = zombie.hp;
  engine.fire();
  engine.update(.08);
  assert.ok(zombie.hp < hp);
  engine.destroy();
});

test('Justin Biboy fires musical-note projectiles', () => {
  const { engine } = game('story', 0, 'justin');
  engine.fire();
  assert.equal(engine.player.hero, 'justin');
  assert.equal(engine.shots[0].hero, 'justin');
  assert.ok(engine.shots[0].y > 350);
  engine.destroy();
});

test('City Under Siege drops a usable temporary weapon', () => {
  const { engine } = game('story', 1);
  engine.spawnLeft = 0;
  engine.update(2.4);
  const pickup = engine.pickups.find(item => item.type === 'weapon');
  assert.equal(pickup?.weapon, 'shotgun');
  engine.player.x = pickup.x;
  engine.update(.1);
  assert.equal(engine.weapon, 'shotgun');
  assert.ok(engine.availableWeapons.has('shotgun'));
  engine.destroy();
});

test('both illustrated mutants enter later waves', () => {
  const { engine } = game('story', 1);
  engine.wave = 2;
  const random = Math.random;
  try {
    Math.random = () => .12;
    assert.equal(engine.chooseEnemy(), 'brute28');
    Math.random = () => .21;
    assert.equal(engine.chooseEnemy(), 'brute27');
  } finally { Math.random = random; engine.destroy(); }
});

test('Gi Kumot Kumot arrives in City wave two and fires a sonic note', () => {
  const { engine } = game('story', 1);
  engine.wave = 2;
  engine.beginWave();
  engine.update(.31);
  const rider = engine.enemies.find(enemy => enemy.type === 'ebike');
  assert.ok(rider);
  rider.x = engine.player.x + 300;
  rider.attack = 0;
  engine.update(.02);
  assert.ok(engine.hostileShots.some(shot => shot.kind === 'sonic'));
  engine.destroy();
});

test('Q switches between starter guns and cycles back', () => {
  const { engine } = game();
  assert.equal(engine.weapon, 'pistol');
  engine.press('switch');
  assert.equal(engine.weapon, 'shotgun');
  engine.press('switch');
  assert.equal(engine.weapon, 'pistol');
  engine.destroy();
});

test('old saves gain the starter shotgun and ready ally', () => {
  globalThis.localStorage = { getItem: () => JSON.stringify({ unlocked: ['pistol'], ally: false }) };
  const save = loadSave();
  assert.deepEqual(save.unlocked, ['pistol', 'shotgun']);
  assert.equal(save.ally, true);
  delete globalThis.localStorage;
});

test('Space jump lifts the hero past melee and low projectiles', () => {
  const { engine } = game();
  engine.spawnLeft = 0;
  engine.spawnEnemy('normal');
  const zombie = engine.enemies[0];
  zombie.x = engine.player.x + 30;
  zombie.attack = 99;
  engine.press('jump');
  for (let i = 0; i < 6; i++) engine.update(.05);
  assert.ok(engine.player.y < 390);
  const hp = engine.player.hp;
  zombie.attack = 0;
  engine.hostileShots.push({ x:engine.player.x, y:390, vx:0, life:1, damage:8 });
  engine.update(.01);
  assert.equal(engine.player.hp, hp);
  zombie.attack = 99;
  for (let i = 0; i < 20; i++) engine.update(.05);
  assert.equal(engine.player.grounded, true);
  engine.press('jump');
  assert.equal(engine.player.grounded, false);
  engine.destroy();
});

test('shield blocks damage while active and cannot restart during its 10 second cooldown', () => {
  const { engine } = game();
  const hp = engine.player.hp;
  engine.press('shield');
  assert.equal(engine.shieldClock, 10);
  engine.damagePlayer(20);
  assert.equal(engine.player.hp, hp);
  engine.update(2.5);
  engine.press('shield');
  assert.equal(engine.shieldTime, 0);
  engine.damagePlayer(20);
  assert.equal(engine.player.hp, hp - 20);
  engine.destroy();
});

test('difficulty changes wave size, enemy health, and incoming damage', () => {
  const easy = game('story', 0, 'officer', 'easy').engine;
  const medium = game('story', 0, 'officer', 'medium').engine;
  const hard = game('story', 0, 'officer', 'hard').engine;
  assert.ok(easy.spawnLeft < medium.spawnLeft && medium.spawnLeft < hard.spawnLeft);
  for (const engine of [easy, medium, hard]) {
    engine.spawnLeft = 0;
    engine.spawnEnemy('normal');
    engine.enemies[0].x = engine.player.x + 25;
    engine.enemies[0].attack = 0;
    engine.update(.01);
  }
  assert.ok(easy.enemies[0].maxHp < medium.enemies[0].maxHp && medium.enemies[0].maxHp < hard.enemies[0].maxHp);
  assert.ok(easy.player.hp > medium.player.hp && medium.player.hp > hard.player.hp);
  for (const engine of [easy, medium, hard]) engine.destroy();
});

test('Flying Chris is always ready initially, flies, and his bomb damages enemies', () => {
  const { engine } = game();
  engine.spawnLeft = 0;
  engine.spawnEnemy('tank');
  const tank = engine.enemies[0];
  tank.x = engine.player.x + 180;
  tank.attack = 99;
  const hp = tank.hp;
  engine.ability();
  assert.equal(engine.allyClock, 30);
  const startX = engine.allyX;
  for (let i = 0; i < 45; i++) engine.update(.05);
  assert.ok(engine.allyX > startX);
  assert.ok(tank.hp < hp);
  assert.ok(engine.allyClock > 0);
  engine.destroy();
});

test('final wave summons the Zombie King and victory unlocks completion', () => {
  const { engine, result } = game('story', 2);
  engine.wave = 5;
  engine.spawnLeft = 0;
  engine.update(.1);
  const boss = engine.enemies.find(enemy => enemy.type === 'boss');
  assert.ok(boss);
  engine.damageEnemy(boss, boss.maxHp * .5);
  engine.update(.1);
  assert.equal(engine.enemies.filter(enemy => enemy.type === 'runner').length, 2);
  for (const enemy of engine.enemies) engine.damageEnemy(enemy, enemy.hp + 1);
  engine.update(2.4);
  assert.equal(result()?.win, true);
  assert.equal(engine.save.completed, 3);
  engine.destroy();
});

test('survival finish stores the score and time', () => {
  const { engine } = game('survival');
  engine.score = 420;
  engine.time = 65.8;
  engine.finish(false);
  assert.equal(engine.save.highScore, 420);
  assert.equal(engine.save.bestTime, 65);
  engine.destroy();
});
