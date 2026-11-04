import { ENEMIES, LEVELS, WEAPONS } from './data.js';

const officerSprite = new Image();
officerSprite.src = '/assets/officer-hero.png';
const justinSprite = new Image();
justinSprite.src = '/assets/justin-biboy-hero.png';
const flyingChrisSprite = new Image();
flyingChrisSprite.src = '/assets/flying-chris.png';
const zombieKingSprite = new Image();
zombieKingSprite.src = '/assets/zombie-king.png';
const mutant28Sprite = new Image();
mutant28Sprite.src = '/assets/mutant-28.png';
const mutant27Sprite = new Image();
mutant27Sprite.src = '/assets/mutant-27.png';
const ebikeSprite = new Image();
ebikeSprite.src = '/assets/gi-kumot-kumot-ebike.png';
const normalZombieSprite = new Image();
normalZombieSprite.src = '/assets/zombie-normal.png';
const runnerZombieSprite = new Image();
runnerZombieSprite.src = '/assets/zombie-runner.png';
const tankZombieSprite = new Image();
tankZombieSprite.src = '/assets/zombie-tank.png';
const specialZombieSprite = new Image();
specialZombieSprite.src = '/assets/zombie-special.png';

const R = (ctx,x,y,w,h,c) => { ctx.fillStyle=c; ctx.fillRect(x,y,w,h); };
const circle = (ctx,x,y,r,c) => { ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); };
const line = (ctx,x1,y1,x2,y2,c,w=2) => { ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); };
const text = (ctx,s,x,y,size,color,align='left') => { ctx.font=`900 ${size}px "Arial Black", system-ui`; ctx.textAlign=align; ctx.fillStyle='#172333'; ctx.fillText(s,x+2,y+2); ctx.fillStyle=color; ctx.fillText(s,x,y); };

function background(g) {
  const c=g.ctx, level=g.mode==='survival' ? LEVELS[1] : g.config;
  const sky=c.createLinearGradient(0,0,0,440); sky.addColorStop(0,level.sky[0]); sky.addColorStop(1,level.sky[1]); R(c,0,0,960,540,sky);
  circle(c,790-g.camera*.03,95,50,level.night?'#d6e2ed':'#fff0b4');
  for (let i=0;i<28;i++) {
    const x=i*148-(g.camera*.16%148), h=85+(i*31%75);
    R(c,x,286-h,110,h+160,level.night?'#26324c':'#898d91');
    for(let j=0;j<3;j++) for(let k=0;k<5;k++) R(c,x+17+j*30,310-h+k*27,12,13,level.night?'#eac58b':'#b4b4ac');
  }
  R(c,0,343,960,96,level.night?'#344358':'#6d8d88');
  for(let i=0;i<15;i++) {
    const wx=i*165-(g.camera*.47%165), h=115+(i*47%86), col=['#c68067','#e0ad7c','#6c9b9a','#ab83a2'][i%4];
    R(c,wx,416-h,145,h,col); R(c,wx-3,416-h,151,10,'#333d4c');
    for(let j=0;j<3;j++) for(let k=0;k<2;k++) { R(c,wx+15+j*41,431-h+k*41,25,27,level.night?'#e2c891':'#45556a'); R(c,wx+18+j*41,434-h+k*41,19,21,level.night?'#f9deab':'#8298a5'); }
    if(i%3===0) { R(c,wx+10,379,124,32,'#293e57'); text(c,i%2?'SARI-SARI':'KAPE • TINAPAY',wx+72,401,12,'#fff1b4','center'); R(c,wx+13,411,119,17,'#eac37c'); }
  }
  const offset=g.camera;
  c.save(); c.translate(-offset,0);
  for(let i=0;i<Math.ceil(g.length/520);i++) {
    const x=i*520+140;
    R(c,x,316,7,115,'#353c4a'); R(c,x-21,312,48,8,'#353c4a'); circle(c,x+1,319,11,level.night?'#ffe4a1':'#e6e8d4');
    if(i%2===0) {
      R(c,x+190,380,96,45,'#ecc750'); R(c,x+197,386,80,20,'#2e647b'); R(c,x+202,410,70,5,'#4a5962');
      circle(c,x+212,426,10,'#293344'); circle(c,x+268,426,10,'#293344');
      text(c,'JEEP',x+239,405,10,'#fffae3','center');
    }
  }
  c.restore();
  R(c,0,430,960,110,level.night?'#414452':'#666069'); R(c,0,430,960,9,'#d7c798');
  for(let i=0;i<10;i++) R(c,i*140-(g.camera%140),480,64,6,'#e5d4a3');
  const vignette=c.createLinearGradient(0,0,0,540); vignette.addColorStop(0,'#11142644'); vignette.addColorStop(.6,'#00000000'); vignette.addColorStop(1,'#10172955'); R(c,0,0,960,540,vignette);
}

function shadow(c,x,w) { c.fillStyle='#13172966'; c.beginPath(); c.ellipse(x,3,w,7,0,0,Math.PI*2); c.fill(); }

function drawPlayer(c,p,time) {
  const walk=Math.sin(time*13)*Math.min(1,Math.abs(p.vx||0)/180), bob=Math.abs(walk)*2;
  c.save(); c.translate(p.x,p.y-bob); c.scale(p.facing||1,1);
  if(p.invuln>0 && Math.floor(time*15)%2===0) c.globalAlpha=.5;
  if(p.hero==='justin') {
    if(p.y>=429) shadow(c,0,22);
    if(!p.alive) c.rotate(-Math.min(1,(p.deathAge||0)/.55)*1.2);
    else { c.translate(-(p.shootPose||0)*30,0); c.rotate(walk*.018); c.scale(1+Math.sin(time*2)*.006,1-Math.sin(time*2)*.006); }
    if(justinSprite.complete && justinSprite.naturalWidth) c.drawImage(justinSprite,-56,-116,112,116);
    if(p.flash>0) { circle(c,57,-44,11,'#b8fff1'); text(c,'♪',63,-39,20,'#86f5ef','center'); }
    c.restore(); return;
  }
  if(officerSprite.complete && officerSprite.naturalWidth) {
    if(p.y>=429) shadow(c,0,23);
    if (!p.alive) c.rotate(-Math.min(1,(p.deathAge||0)/.55)*1.2);
    else { c.translate(-(p.shootPose||0)*30,0); c.rotate(walk*.018); c.scale(1+Math.sin(time*2)*.006,1-Math.sin(time*2)*.006); }
    c.drawImage(officerSprite,-56,-116,112,116);
    if(p.flash>0) { circle(c,48,-83,10,'#fff5af'); circle(c,55,-83,5,'#ffae51'); }
    c.restore(); return;
  }
  if(p.y>=429) shadow(c,0,22);
  R(c,-14,-32+walk*4,11,31,'#1e3045'); R(c,3,-32-walk*4,11,31,'#1e3045');
  R(c,-17,-11+walk*4,15,9,'#121c29'); R(c,2,-11-walk*4,15,9,'#121c29');
  R(c,-19,-73,38,44,'#334353'); R(c,-14,-69,27,37,'#485e6d');
  R(c,-20,-68,9,28,'#c99370'); R(c,13,-68,9,25,'#c99370');
  R(c,-22,-100,44,32,'#c99370'); R(c,-25,-94,8,17,'#c99370'); R(c,-19,-103,38,8,'#252c35');
  R(c,-19,-96,14,5,'#252c35'); R(c,4,-96,14,5,'#252c35');
  R(c,-13,-86,5,3,'#1d2931'); R(c,8,-86,5,3,'#1d2931');
  R(c,-3,-81,8,4,'#a66653'); R(c,-9,-74,17,3,'#51413c');
  R(c,15,-61,24,9,'#cfaa82'); R(c,35,-59,21,6,'#303946');
  if(p.flash>0) { circle(c,59,-56,11,'#fff6ba'); circle(c,65,-56,6,'#ffb554'); }
  c.restore();
}

function drawFlyingChris(c,g) {
  c.save();
  c.translate(g.allyX,g.allyY+Math.sin(g.time*7)*4);
  c.rotate(Math.sin(g.time*4)*.025);
  for(let i=0;i<3;i++) line(c,-112-i*16,27+i*9,-145-i*16,27+i*9,'#f6c5f688',3);
  if(flyingChrisSprite.complete && flyingChrisSprite.naturalWidth) c.drawImage(flyingChrisSprite,-115,-61,230,115);
  c.restore();
}

function drawFeaturedEnemy(c,e,time) {
  const ebike=e.type==='ebike';
  const sprite=ebike?ebikeSprite:e.type==='brute28'?mutant28Sprite:mutant27Sprite;
  const width=ebike?178:e.type==='brute28'?126:135;
  const height=ebike?165:e.type==='brute28'?172:166;
  const pulse=Math.sin(e.phase*2);
  c.save(); c.translate(e.x,e.y);
  shadow(c,0,ebike?68:43);
  c.scale(e.x > e.targetX ? 1 : -1,1);
  if(ebike) {
    for(let i=0;i<3;i++) line(c,75+i*10,-28-i*12,105+i*10,-28-i*12,'#be74f4aa',3);
  }
  c.translate(0,-Math.abs(pulse)*(ebike?1:3));
  c.rotate((ebike ? .012 : e.type==='brute27' ? .025 : .015)*pulse-(e.attackPose||0)*(ebike ? .07 : .38));
  if(e.hurt>0) c.globalAlpha=.58;
  if(sprite.complete && sprite.naturalWidth) c.drawImage(sprite,-width/2,-height,width,height);
  c.restore();
  if(e.hp<e.maxHp) { R(c,e.x-45,e.y-height-10,90,6,'#2a2331'); R(c,e.x-45,e.y-height-10,90*Math.max(0,e.hp/e.maxHp),6,ebike?'#ef83d6':'#d8a071'); }
}

function drawEnemy(c,e,time) {
  const s=ENEMIES[e.type], b=e.type==='boss', tank=e.type==='tank', scale=b?1.55:tank?1.23:e.type==='runner'?.85:1;
  if (e.type === 'brute28' || e.type === 'brute27' || e.type === 'ebike') { drawFeaturedEnemy(c,e,time); return; }
  const illustrated = {
    normal: [normalZombieSprite, 120, 128],
    runner: [runnerZombieSprite, 142, 104],
    tank: [tankZombieSprite, 168, 162],
    special: [specialZombieSprite, 128, 144],
  }[e.type];
  if (illustrated && illustrated[0].complete && illustrated[0].naturalWidth) {
    const [sprite,width,height] = illustrated;
    c.save(); c.translate(e.x,e.y);
    shadow(c,0,width*.24);
    c.scale(e.x < (e.targetX||e.x+1) ? 1 : -1,1);
    c.translate(0,-Math.abs(Math.sin(e.phase*2))*(e.type==='runner'?5:2));
    c.rotate(Math.sin(e.phase*2)*.018-(e.attackPose||0)*.18);
    if(e.hurt>0) c.globalAlpha=.58;
    c.drawImage(sprite,-width/2,-height,width,height);
    c.restore();
    if(e.hp<e.maxHp) { R(c,e.x-s.size,e.y-height-9,s.size*2,5,'#261f30'); R(c,e.x-s.size,e.y-height-9,s.size*2*Math.max(0,e.hp/e.maxHp),5,'#a8dd8c'); }
    return;
  }
  if (b && zombieKingSprite.complete && zombieKingSprite.naturalWidth) {
    c.save(); c.translate(e.x,e.y);
    shadow(c,0,48);
    c.scale(e.x > e.targetX ? 1 : -1,1);
    c.translate(0,Math.sin(time*2.6)*2);
    c.rotate((e.attackPose||0)*-.18);
    if(e.hurt>0) c.globalAlpha=.58;
    c.drawImage(zombieKingSprite,-96,-190,192,190);
    c.restore();
    if(e.hp<e.maxHp) { R(c,e.x-s.size,e.y-201,s.size*2,6,'#261f30'); R(c,e.x-s.size,e.y-201,s.size*2*Math.max(0,e.hp/e.maxHp),6,'#f6a0ac'); }
    return;
  }
  const walk=Math.sin(e.phase*2)*5;
  c.save(); c.translate(e.x,e.y); c.scale((e.x < (e.targetX||e.x+1))?1:-1,1); c.scale(scale,scale);
  if(e.hurt>0) c.globalAlpha=.6;
  shadow(c,0,s.size);
  R(c,-15,-32+walk,12,32,'#3d4751'); R(c,4,-32-walk,12,32,'#3d4751');
  R(c,-21,-72,42,43,b?'#6e3d73':tank?'#526a58':e.type==='special'?'#655c86':'#866d58');
  R(c,-22,-69,10,32,s.color); R(c,14,-68,10+(e.attackPose||0)*65,32,s.color);
  R(c,-20,-100,40,32,s.color); R(c,-25,-91,8,16,s.color);
  R(c,-14,-90,8,5,b?'#ffdf75':'#e74c5a'); R(c,7,-90,8,5,b?'#ffdf75':'#e74c5a');
  R(c,-7,-77,17,4,'#413d43'); R(c,-3,-77,3,4,'#f4e8ce'); R(c,5,-77,3,4,'#f4e8ce');
  if(b) { R(c,-27,-113,54,14,'#e4bc5d'); R(c,-23,-123,9,13,'#e4bc5d'); R(c,-4,-132,9,21,'#e4bc5d'); R(c,15,-123,9,13,'#e4bc5d'); circle(c,0,-107,5,'#ed6373'); }
  if(e.type==='special') { R(c,-24,-107,49,8,'#5d4387'); circle(c,22,-56,7,'#cf8bfb'); }
  c.restore();
  if(e.hp<e.maxHp) { R(c,e.x-s.size, e.y-128*scale, s.size*2,5,'#261f30'); R(c,e.x-s.size,e.y-128*scale,s.size*2*Math.max(0,e.hp/e.maxHp),5,b?'#f6a0ac':'#a8dd8c'); }
}

function drawPickup(c,p) {
  const y=p.y+Math.sin(p.phase)*5;
  circle(c,p.x,y,18,'#19243d99'); circle(c,p.x,y,14,{health:'#e76572',ammo:'#e1b75c',rapid:'#55cbb9',badge:'#ffdc74',weapon:'#f29661'}[p.type]);
  if(p.type==='health') { R(c,p.x-3,y-9,6,18,'#fff'); R(c,p.x-9,y-3,18,6,'#fff'); }
  else text(c,{ammo:'A',rapid:'⚡',badge:'★',weapon:'W'}[p.type],p.x,y+6,18,'#26394e','center');
}

export function renderGame(g) {
  const c=g.ctx, p=g.player;
  c.save(); c.setTransform(g.canvas.width/960,0,0,g.canvas.height/540,0,0);
  c.translate((Math.random()-.5)*g.shake,(Math.random()-.5)*g.shake);
  background(g);
  c.save(); c.translate(-g.camera,0);
  for(const pickup of g.pickups) if(pickup.x>g.camera-30&&pickup.x<g.camera+990) drawPickup(c,pickup);
  for(const e of g.enemies) if(e.x>g.camera-100&&e.x<g.camera+1060) { e.targetX=p.x; drawEnemy(c,e,g.time); }
  if(g.allyTime>0) drawFlyingChris(c,g);
  if(p.y<429) { c.save(); c.translate(p.x,430); shadow(c,0,Math.max(10,22-(430-p.y)*.045)); c.restore(); }
  drawPlayer(c,p,g.time);
  if(g.shieldTime>0) {
    c.save(); c.translate(p.x,p.y-59);
    c.fillStyle='#78dfff24'; c.strokeStyle='#a4efffe8'; c.lineWidth=3;
    c.beginPath(); c.ellipse(0,0,59+Math.sin(g.time*10)*2,76,0,0,Math.PI*2); c.fill(); c.stroke();
    c.restore();
  }
  for(const bomb of g.allyBombs || []) {
    c.save(); c.translate(bomb.x,bomb.y); c.rotate(bomb.angle);
    circle(c,0,0,10,'#1f2534'); circle(c,-3,-3,3,'#8791a0');
    line(c,3,-7,7,-15,'#eac177',2); circle(c,8,-16,4,'#ffbd62');
    c.restore();
  }
  for(const s of g.shots) { if(s.hero==='justin') { circle(c,s.x,s.y,s.type==='rocket'?14:9,'#8df6eb88'); text(c,s.type==='rocket'?'♫':'♪',s.x,s.y+6,s.type==='rocket'?23:18,s.type==='shotgun'?'#ffb1eb':'#b5fff1','center'); } else if(s.type==='rocket') { circle(c,s.x,s.y,11,'#f16854'); circle(c,s.x-s.vx*.013,s.y,8,'#ffd080'); } else { R(c,s.x-6,s.y-2,13,4,WEAPONS[s.type].color); circle(c,s.x,s.y,3,'#fffbd8'); } }
  for(const s of g.hostileShots) { if(s.kind==='sonic') text(c,'♫',s.x,s.y+6,22,'#ff9eed','center'); else { circle(c,s.x,s.y,s.size,s.boss?'#f275bd':'#b27ae0'); circle(c,s.x,s.y,s.size*.5,s.boss?'#ffefb0':'#f3b7ec'); } }
  for(const b of g.bursts) { c.strokeStyle=b.color; c.lineWidth=13*b.life/.4; c.beginPath(); c.arc(b.x,b.y,b.radius,0,Math.PI*2); c.stroke(); }
  for(const part of g.particles) { c.globalAlpha=Math.min(1,part.life/.35); R(c,part.x,part.y,part.size,part.size,part.color); c.globalAlpha=1; }
  for(const f of g.floaters) { c.globalAlpha=Math.min(1,f.life/.25); text(c,f.text,f.x,f.y,f.size,f.color,'center'); c.globalAlpha=1; }
  c.restore();
  if(g.paused) { R(c,0,0,960,540,'#09152588'); text(c,'PAUSED',480,258,43,'#ffe8a6','center'); }
  c.restore();
}
