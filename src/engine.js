import { WEAPONS, ENEMIES, LEVELS, DIFFICULTIES } from './data.js';
import { audio } from './audio.js';
import { renderGame } from './render.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const between = (a, b) => a + Math.random() * (b - a);

export class GameEngine {
  constructor(canvas, { mode, level, save, onHud, onSave, onFinish }) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.mode = mode; this.level = level;
    this.config = LEVELS[level] || LEVELS[0]; this.length = mode === 'survival' ? 6000 : this.config.length;
    this.save = structuredClone(save); this.hero = this.save.hero === 'justin' ? 'justin' : 'officer'; this.onHud = onHud; this.onSave = onSave; this.onFinish = onFinish;
    this.difficulty = DIFFICULTIES[this.save.settings?.difficulty] || DIFFICULTIES.medium;
    this.keys = new Set(); this.paused = false; this.done = false; this.time = 0; this.last = 0;
    this.wave = 1; this.waveTotal = mode === 'survival' ? Infinity : this.config.waves;
    this.spawnLeft = 0; this.spawnClock = 0; this.waveDelay = 0; this.bossSpawned = false;
    this.player = { x: 280, y: 430, vx: 0, vy: 0, grounded: true, facing: 1, hero: this.hero, hp: 100 + this.save.health * 20, maxHp: 100 + this.save.health * 20, invuln: 0, flash: 0, shootPose: 0, alive: true };
    this.weapon = 'pistol'; this.availableWeapons = new Set(['pistol', 'shotgun', ...this.save.unlocked]); this.ammo = { shotgun: 28, rifle: 140, rocket: 12 }; this.fireClock = 0;
    this.grenadeClock = 0; this.allyClock = 0; this.allyTime = 0; this.allyFire = 0; this.allyX = this.player.x - 260; this.allyY = 225; this.allyBombs = []; this.shieldClock = 0; this.shieldTime = 0; this.rapidTime = 0;
    this.score = 0; this.combo = 0; this.comboTime = 0; this.camera = 0; this.shake = 0; this.hudClock = 0;
    this.enemies = []; this.shots = []; this.hostileShots = []; this.particles = []; this.pickups = []; this.floaters = []; this.bursts = [];
    this.resizeObserver = new ResizeObserver(() => this.resize()); this.resizeObserver.observe(canvas);
    this.resize(); this.beginWave(); this.frame = this.frame.bind(this); this.raf = requestAnimationFrame(this.frame);
  }
  resize() {
    const r = this.canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.round(r.width * dpr)); this.canvas.height = Math.max(1, Math.round(r.height * dpr));
    this.ctx.setTransform(this.canvas.width / 960, 0, 0, this.canvas.height / 540, 0, 0);
  }
  destroy() { cancelAnimationFrame(this.raf); this.resizeObserver.disconnect(); this.keys.clear(); }
  setPaused(value) { this.paused = value; if (value) this.keys.clear(); this.last = performance.now(); }
  press(key) { if (this.paused || this.done || !this.player.alive) return; this.keys.add(key); if (key === 'jump') this.jump(); if (key === 'shield') this.shield(); if (key === 'switch') this.switchWeapon(); if (key === 'grenade') this.grenade(); if (key === 'ability') this.ability(); }
  release(key) { this.keys.delete(key); }
  jump() {
    if (!this.player.grounded) return;
    this.player.grounded = false; this.player.vy = -600; audio.play('jump');
  }
  shield() {
    if (this.shieldClock > 0) return;
    this.shieldClock = 10; this.shieldTime = 2.5;
    this.floatText(this.player.x,this.player.y-120,'SHIELD UP!','#a0efff',.8,17);
    audio.play('shield');
  }
  switchWeapon() {
    const available = [...this.availableWeapons].filter(w => w === 'pistol' || this.ammo[w] > 0);
    const at = available.indexOf(this.weapon); this.weapon = available[(at + 1) % available.length] || 'pistol'; audio.play('switch'); this.floatText(this.player.x, this.player.y - 125, WEAPONS[this.weapon].name.toUpperCase(), '#ffe39f', .7, 15); this.emitHud();
  }
  beginWave() {
    const final = this.mode === 'story' && this.level === 2 && this.wave === this.config.waves;
    this.spawnLeft = Math.ceil((final ? 9 : Math.min(3 + this.wave * 2 + this.level * 2, 27)) * this.difficulty.spawn);
    this.featuredQueue = [];
    if ((this.mode === 'story' && this.level >= 1) || this.mode === 'survival') {
      if (this.wave === 2) this.featuredQueue.push('ebike');
      if (this.wave === 3) this.featuredQueue.push('brute28');
      if (this.wave === 4) this.featuredQueue.push('brute27');
    }
    this.spawnClock = .3; this.waveDelay = 0;
    this.floatText(this.player.x, 290, final ? 'FINAL WAVE · ZOMBIE KING' : `WAVE ${this.wave}`, '#ffe68b', 1.9, 26);
    const justinQuips = ['JUSTIN BIBOY: Turn it up!', 'JUSTIN BIBOY: These notes hit hard!', 'JUSTIN BIBOY: This crowd is wild!'];
    const quip = this.hero === 'justin' ? justinQuips[(this.wave - 1) % justinQuips.length] : this.mode === 'survival' ? 'OFFICER DAN: Overtime again?' : this.config.quips[(this.wave - 1) % this.config.quips.length];
    this.floatText(this.player.x, 255, quip, '#d6fbef', 2.6, 15);
    if (this.mode === 'story' && this.level === 1 && (this.wave === 2 || this.wave === 4)) {
      this.drop(clamp(this.player.x + 75, 45, this.length - 45), 'weapon', this.wave === 2 ? 'shotgun' : 'rifle');
    }
  }
  spawnEnemy(type) {
    const stat = ENEMIES[type], side = Math.random() < .5 ? -1 : 1;
    const x = clamp(this.player.x + side * between(550, 770), 35, this.length - 35);
    const hp = stat.hp * (1 + (this.mode === 'survival' ? (this.wave - 1) * .09 : this.level * .12)) * this.difficulty.hp;
    this.enemies.push({ type, x, y: 430, hp, maxHp: hp, attack: between(.5, 1.4), attackPose: 0, hurt: 0, phase: between(0, 7), dead: false, summoned: false });
  }
  chooseEnemy() {
    const r = Math.random();
    const bikeEligible = this.mode === 'survival' ? this.wave >= 2 : this.level >= 1 && this.wave >= 2;
    if (bikeEligible && r < .08) return 'ebike';
    const afterBike = bikeEligible ? (r - .08) / .92 : r;
    const mutants = this.mode === 'survival' ? this.wave >= 3 : this.level >= 1 && this.wave >= 2;
    if (mutants && afterBike < .09) return 'brute28';
    if (mutants && afterBike < .18) return 'brute27';
    const pick = mutants ? (afterBike - .18) / .82 : afterBike;
    if (this.wave >= 2 && pick < .14) return 'special';
    if (this.wave >= 3 && pick < .30) return 'tank';
    if (pick < .48 + this.wave * .025) return 'runner';
    return 'normal';
  }
  fire() {
    const w = WEAPONS[this.weapon];
    if (this.fireClock > 0) return;
    if (this.weapon !== 'pistol' && this.ammo[this.weapon] <= 0) { this.weapon = 'pistol'; return; }
    this.fireClock = w.rate * (1 - this.save.fireRate * .09) * (this.rapidTime > 0 ? .47 : 1);
    if (this.weapon !== 'pistol') this.ammo[this.weapon]--;
    const p = this.player, count = this.weapon === 'shotgun' ? 6 : 1;
    for (let i = 0; i < count; i++) {
      const spread = this.weapon === 'shotgun' ? (i - 2.5) * 31 : this.weapon === 'rifle' ? between(-8,8) : 0;
      this.shots.push({ x: p.x + p.facing * 49, y: (this.hero === 'justin' ? 366 : 347) + (p.y - 430) + between(-3,3), vx: p.facing * w.speed, vy: spread, life: this.weapon === 'shotgun' ? .34 : 1.3, damage: w.damage * (1 + this.save.damage * .18), type: this.weapon, hero: this.hero, hit: new Set() });
    }
    p.shootPose = .12; p.flash = .095;
    if (this.weapon === 'shotgun' || this.weapon === 'rocket') this.shake = this.weapon === 'rocket' ? 10 : 4;
    if (this.hero === 'justin') audio.playNote(this.weapon); else audio.play(this.weapon);
    if (this.ammo[this.weapon] === 0) this.weapon = 'pistol';
  }
  grenade() {
    if (this.grenadeClock > 0 || this.done || this.paused) return;
    this.grenadeClock = 12; audio.play('grenade');
    const x = clamp(this.player.x + this.player.facing * 225, 30, this.length - 30);
    this.bursts.push({ x, y: 365, radius: 0, max: 125, life: .4, color: '#ffb252' });
    this.shake = 11;
    for (const e of this.enemies) if (Math.abs(e.x - x) < 130) this.damageEnemy(e, 115);
    for (let i = 0; i < 30; i++) this.particle(x, 390, '#ffc46a', 220);
    audio.play('explosion');
  }
  ability() {
    if (this.allyClock > 0 || this.done || this.paused) return;
    this.allyClock = 30; this.allyTime = 8; this.allyFire = .45; this.allyX = this.player.x - 260; this.allyY = 225;
    this.floatText(this.player.x, 310, 'FLYING CHRIS!', '#ffd49a', 1.5, 21); audio.play('pickup');
  }
  damageEnemy(e, amount) {
    if (e.dead) return;
    e.hp -= amount; e.hurt = .13;
    this.floatText(e.x, 345, String(Math.round(amount)), '#fff0bd', .65, 16);
    this.particle(e.x, 395, '#b9df91', 75); audio.play('hit');
    if (e.hp <= 0) {
      e.dead = true; const s = ENEMIES[e.type];
      this.combo++; this.comboTime = 4;
      const multiplier = this.mode === 'survival' ? Math.min(5, 1 + Math.floor(this.combo / 5)) : 1;
      this.score += s.points * multiplier;
      this.save.badges += s.badge; this.onSave(this.save);
      this.floatText(e.x, 325, `+${s.badge} BADGES`, '#ffe17a', 1.1, 15);
      for (let i=0;i<(e.type === 'boss' ? 45 : 12);i++) this.particle(e.x, 392, s.color, 160);
      if (Math.random() < .18 || e.type === 'boss') this.drop(e.x, e.type === 'boss' ? 'health' : ['health','ammo','rapid','badge'][Math.floor(Math.random()*4)]);
      audio.play('badge');
    }
  }
  damagePlayer(amount) {
    const p = this.player; if (p.invuln > 0 || !p.alive) return;
    if (this.shieldTime > 0) { this.floatText(p.x,p.y-85,'BLOCKED','#a8f0ff',.45,15); audio.play('shieldHit'); return; }
    p.hp = Math.max(0, p.hp - amount); p.invuln = .95; this.shake = 8; this.floatText(p.x, 330, `−${amount}`, '#ff687b', .9, 23); audio.play('hurt');
    if (p.hp <= 0) { p.alive = false; p.deathAge = 0; this.keys.clear(); this.emitHud(); }
  }
  drop(x, type, weapon = null) { this.pickups.push({ x, y: 399, type, weapon, life: 15, phase: 0 }); }
  collect(p) {
    if (p.type === 'health') this.player.hp = Math.min(this.player.maxHp, this.player.hp + 35);
    if (p.type === 'ammo') for (const w of ['shotgun','rifle','rocket']) if (this.availableWeapons.has(w)) this.ammo[w] += Math.ceil(WEAPONS[w].ammo * .28);
    if (p.type === 'weapon') { this.availableWeapons.add(p.weapon); this.ammo[p.weapon] += Math.ceil(WEAPONS[p.weapon].ammo * .35); this.weapon = p.weapon; }
    if (p.type === 'rapid') this.rapidTime = 9;
    if (p.type === 'badge') { this.save.badges += 15; this.onSave(this.save); }
    this.floatText(p.x, 350, p.type === 'weapon' ? `${WEAPONS[p.weapon].name.toUpperCase()} DROP` : {health:'+35 HP',ammo:'AMMO RESTOCK',rapid:'RAPID FIRE',badge:'+15 BADGES'}[p.type], '#9cf1d4', 1.2, 17); audio.play('pickup'); p.life = -1;
  }
  particle(x,y,color,power) {
    if (this.particles.length > 180) return;
    this.particles.push({ x,y, vx:between(-power,power), vy:between(-power,power), life:between(.25,.65), max:.65, color, size:between(2,5) });
  }
  floatText(x,y,text,color,life,size) { this.floaters.push({x,y,text,color,life,max:life,size}); }
  finish(win) {
    if (this.done) return; this.done = true;
    if (win && this.mode === 'story') { this.save.completed = Math.max(this.save.completed, this.level + 1); this.save.badges += 35 + this.level * 25; }
    if (this.mode === 'survival') { this.save.highScore = Math.max(this.save.highScore, this.score); this.save.bestTime = Math.max(this.save.bestTime, Math.floor(this.time)); }
    this.onSave(this.save); audio.play(win ? 'victory' : 'defeat');
    this.onFinish({ win, score: this.score, wave: this.wave, time: Math.floor(this.time), mode: this.mode, level: this.level });
  }
  emitHud() {
    this.onHud({ hp: Math.ceil(this.player.hp), maxHp: this.player.maxHp, weapon: this.weapon, ammo: this.weapon === 'pistol' ? '∞' : this.ammo[this.weapon], badges: this.save.badges, score: this.score, wave: this.wave, remaining: this.spawnLeft + this.enemies.filter(e => !e.dead).length, time: Math.floor(this.time), grenade: Math.ceil(this.grenadeClock), ability: Math.ceil(this.allyClock), shield: Math.ceil(this.shieldClock), shieldActive: Math.ceil(this.shieldTime), rapid: Math.ceil(this.rapidTime), combo: this.combo, boss: this.enemies.find(e => e.type === 'boss' && !e.dead)?.hp || 0, bossMax: ENEMIES.boss.hp * (1 + this.level * .12) * this.difficulty.hp });
  }
  frame(now) {
    this.raf = requestAnimationFrame(this.frame);
    if (!this.last) this.last = now;
    const dt = Math.min((now - this.last) / 1000, .05); this.last = now;
    if (!this.paused && !this.done) this.update(dt);
    renderGame(this);
  }
  update(dt) {
    this.time += dt; audio.tickMusic(dt, true);
    const p = this.player;
    if (!p.alive) { p.deathAge += dt; this.shake *= Math.max(0,1-dt*10); if (p.deathAge >= .75) this.finish(false); return; }
    const dir = (this.keys.has('right') ? 1 : 0) - (this.keys.has('left') ? 1 : 0);
    p.vx += ((dir * 225) - p.vx) * Math.min(1, dt * 12);
    p.x = clamp(p.x + p.vx * dt, 34, this.length - 34);
    if (!p.grounded) {
      p.vy += 1500 * dt; p.y += p.vy * dt;
      if (p.y >= 430) { p.y = 430; p.vy = 0; p.grounded = true; }
    }
    if (dir) p.facing = dir;
    this.camera += (clamp(p.x - 300, 0, this.length - 960) - this.camera) * Math.min(1, dt * 6);
    this.fireClock = Math.max(0, this.fireClock - dt); this.grenadeClock = Math.max(0, this.grenadeClock - dt); this.allyClock = Math.max(0, this.allyClock - dt); this.shieldClock = Math.max(0, this.shieldClock - dt); this.shieldTime = Math.max(0, this.shieldTime - dt);
    this.allyTime = Math.max(0, this.allyTime - dt); this.rapidTime = Math.max(0, this.rapidTime - dt); p.invuln = Math.max(0, p.invuln - dt); p.flash = Math.max(0,p.flash-dt); p.shootPose = Math.max(0,p.shootPose-dt); this.shake *= Math.max(0,1-dt*10);
    if (this.keys.has('shoot')) this.fire();
    if (this.comboTime > 0) { this.comboTime -= dt; if (this.comboTime <= 0) this.combo = 0; }
    if (this.spawnLeft > 0) {
      this.spawnClock -= dt;
      if (this.spawnClock <= 0 && this.enemies.length < 22) {
        this.spawnEnemy(this.featuredQueue.shift() || this.chooseEnemy()); this.spawnLeft--; this.spawnClock = Math.max(.36, 1.18 - this.wave * .07);
      }
    } else if (!this.bossSpawned && this.mode === 'story' && this.level === 2 && this.wave === this.config.waves && this.enemies.every(e=>e.dead)) {
      this.spawnEnemy('boss'); this.bossSpawned = true; this.floatText(p.x,270,'THE ZOMBIE KING ARRIVES','#ff8eaa',2.5,24);
    }
    for (const e of this.enemies) {
      if (e.dead) continue;
      const s = ENEMIES[e.type], delta = p.x - e.x, ad = Math.abs(delta); e.phase += dt * (s.speed * this.difficulty.speed / 35); e.hurt = Math.max(0,e.hurt-dt); e.attackPose = Math.max(0,e.attackPose-dt); e.attack -= dt;
      if (e.type === 'boss' && !e.summoned && e.hp <= e.maxHp * .55) {
        e.summoned = true; this.spawnEnemy('runner'); this.spawnEnemy('runner');
        this.floatText(e.x, 255, 'THE KING CALLS REINFORCEMENTS', '#ffb1d9', 1.7, 18);
      }
      const rush = e.type === 'brute27' && ad < 300 ? 1.45 : 1;
      if (ad > s.size + 19) e.x += Math.sign(delta) * s.speed * this.difficulty.speed * rush * (1 + (this.mode === 'survival' ? this.wave * .035 : this.level * .08)) * dt;
      if (ad < s.size + 22 && p.y > 390 && e.attack <= 0) { this.damagePlayer(Math.ceil(s.damage*this.difficulty.damage)); e.attackPose = .18; e.attack = e.type === 'runner' ? 1.05 : 1.5; }
      if ((e.type === 'special' || e.type === 'boss' || e.type === 'ebike') && ad < 650 && ad > 110 && e.attack <= 0) {
        e.attackPose = .18;
        if (e.type === 'boss') {
          for (const direction of [-1, 1]) for (const height of [358, 385, 410])
            this.hostileShots.push({x:e.x+direction*34,y:height,vx:direction*265,life:3,damage:Math.ceil(s.damage*this.difficulty.damage),size:height===385?14:9,boss:true});
          this.floatText(e.x, 280, 'ROYAL VOLLEY!', '#f3b7ec', .8, 16);
          e.attack = 2.1;
        } else if (e.type === 'ebike') {
          this.hostileShots.push({x:e.x,y:375,vx:Math.sign(delta)*390,life:2.4,damage:Math.ceil(s.damage*this.difficulty.damage),size:12,kind:'sonic'});
          this.floatText(e.x, 277, 'GI KUMOT KUMOT!', '#f4aceb', .9, 15);
          audio.play('sonic'); e.attack = 1.75;
        } else {
          this.hostileShots.push({x:e.x,y:380,vx:Math.sign(delta)*310,life:3,damage:Math.ceil(s.damage*this.difficulty.damage),size:8}); e.attack = 2.3;
        }
      }
    }
    for (const shot of this.shots) {
      shot.x += shot.vx * dt; shot.y += shot.vy * dt; shot.life -= dt;
      for (const e of this.enemies) {
        if (e.dead || shot.hit.has(e)) continue;
        const s = ENEMIES[e.type];
        const bodyTop = e.y - (e.type === 'boss' ? 164 : e.type === 'ebike' ? 155 : e.type === 'brute28' || e.type === 'brute27' ? 150 : e.type === 'tank' ? 126 : 107);
        if (Math.abs(shot.x-e.x) < s.size + (shot.type==='rocket'?12:7) && shot.y > bodyTop && shot.y < e.y - 20) {
          shot.hit.add(e);
          if (shot.type === 'rocket') {
            shot.life = -1; this.bursts.push({x:shot.x,y:shot.y,radius:0,max:120,life:.38,color:this.hero==='justin'?'#8cf4ed':'#ff9d57'}); this.shake=12; audio.play('explosion');
            for (const target of this.enemies) if (!target.dead && Math.abs(target.x-shot.x)<125) this.damageEnemy(target,shot.damage*(1-Math.abs(target.x-shot.x)/230));
            for (let i=0;i<25;i++) this.particle(shot.x,shot.y,'#ffad62',180);
          } else { this.damageEnemy(e,shot.damage); shot.life=-1; }
          break;
        }
      }
    }
    for (const shot of this.hostileShots) { shot.x += shot.vx*dt; shot.life-=dt; if (Math.abs(shot.x-p.x)<22 && Math.abs(shot.y-(p.y-55))<40) { this.damagePlayer(shot.damage); shot.life=-1; } }
    for (const pickup of this.pickups) { pickup.phase+=dt*4; pickup.life-=dt; if (Math.abs(pickup.x-p.x)<30) this.collect(pickup); }
    for (const part of this.particles) { part.x+=part.vx*dt; part.y+=part.vy*dt; part.vy+=250*dt; part.life-=dt; }
    for (const f of this.floaters) { f.y-=28*dt; f.life-=dt; }
    for (const b of this.bursts) { b.radius += 380*dt; b.life-=dt; }
    this.enemies = this.enemies.filter(e=>!e.dead); this.shots=this.shots.filter(s=>s.life>0 && s.x>this.camera-100 && s.x<this.camera+1060); this.hostileShots=this.hostileShots.filter(s=>s.life>0);
    this.pickups=this.pickups.filter(x=>x.life>0); this.particles=this.particles.filter(x=>x.life>0); this.floaters=this.floaters.filter(x=>x.life>0); this.bursts=this.bursts.filter(x=>x.life>0);
    if (this.allyTime > 0) {
      this.allyX += 175 * dt;
      if (this.allyX > p.x + 430) this.allyX = p.x - 280;
      this.allyY = 225 + Math.sin(this.time * 5) * 9;
      this.allyFire -= dt;
      if (this.allyFire <= 0) {
        const nearby = this.enemies.filter(e => !e.dead && Math.abs(e.x - this.allyX) < 600);
        const ahead = nearby.filter(e => e.x >= this.allyX - 60);
        const target = (ahead.length ? ahead : nearby).sort((a,b) => Math.abs(a.x-this.allyX) - Math.abs(b.x-this.allyX))[0];
        const startX = this.allyX - 40;
        const targetX = target ? target.x : clamp(startX + 180, 35, this.length - 35);
        this.allyBombs.push({ x:startX, y:this.allyY - 12, vx:clamp((targetX-startX)/.9,-340,480), vy:-80, angle:0 });
        this.floatText(startX, this.allyY - 35, 'BOMB AWAY!', '#ffe1a3', .75, 14);
        this.allyFire = 1.3; audio.play('grenade');
      }
    }
    for (const bomb of this.allyBombs) {
      bomb.x += bomb.vx * dt; bomb.y += bomb.vy * dt; bomb.vy += 650 * dt; bomb.angle += 8 * dt;
      if (bomb.y >= 405) {
        bomb.y = 405; bomb.exploded = true;
        this.bursts.push({x:bomb.x,y:396,radius:0,max:130,life:.4,color:'#ffbd69'});
        for (const e of this.enemies) if (!e.dead && Math.abs(e.x-bomb.x)<130) this.damageEnemy(e,Math.round((105+this.save.damage*5)*(1-Math.abs(e.x-bomb.x)/260)));
        for (let i=0;i<24;i++) this.particle(bomb.x,397,'#ffbf6f',190);
        this.shake = Math.max(this.shake,7); audio.play('explosion');
      }
    }
    this.allyBombs = this.allyBombs.filter(bomb => !bomb.exploded);
    if (this.spawnLeft === 0 && this.enemies.length === 0 && (!this.bossSpawned || this.mode==='survival' || this.wave===this.config.waves)) {
      this.waveDelay += dt;
      if (this.waveDelay > 2.3) {
        if (this.mode === 'story' && this.wave >= this.config.waves) this.finish(true);
        else { this.wave++; this.bossSpawned=false; this.beginWave(); if (this.mode==='survival') this.drop(p.x + 85, this.wave % 2 ? 'health' : 'ammo'); }
      }
    } else this.waveDelay=0;
    this.hudClock-=dt; if (this.hudClock<=0) { this.hudClock=.12; this.emitHud(); }
  }
}
