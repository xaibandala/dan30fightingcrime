import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from './engine.js';
import { audio } from './audio.js';
import { LEVELS, MUSIC_WEAPON_NAMES, WEAPONS, loadSave, persistSave } from './data.js';

const purchases = [
  { key:'rifle', icon:'╾', title:'Assault Rifle', desc:'Hold fire for a steady stream.', cost:130, type:'weapon' },
  { key:'rocket', icon:'◈', title:'Rocket Launcher', desc:'Explosive splash damage.', cost:190, type:'weapon' },
  { key:'damage', icon:'✦', title:'Stronger Rounds', desc:'+18% weapon damage per tier.', cost:75, max:3, type:'upgrade' },
  { key:'health', icon:'✚', title:'Field Armor', desc:'+20 maximum health per tier.', cost:65, max:3, type:'upgrade' },
  { key:'fireRate', icon:'»', title:'Quick Trigger', desc:'+9% fire rate per tier.', cost:85, max:3, type:'upgrade' },
];

function Action({ children, onClick, variant='primary', disabled=false, className='' }) {
  return <button className={`action ${variant} ${className}`} onClick={() => { audio.unlock(); audio.play('menu'); onClick?.(); }} disabled={disabled}>{children}</button>;
}

function TouchButton({ label, name, engineRef, className='' }) {
  const active = useRef(new Set());
  const down = e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); active.current.add(e.pointerId); engineRef.current?.press(name); };
  const up = e => { e.preventDefault(); active.current.delete(e.pointerId); if (!active.current.size) engineRef.current?.release(name); };
  return <button className={`touch-button ${className}`} onPointerDown={down} onPointerUp={up} onPointerCancel={up} onContextMenu={e=>e.preventDefault()}>{label}</button>;
}

function GameStage({ session, save, onSave, onFinish, hud, setHud, engineRef, paused, onPause, onExit, result, onRetry, onNext }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const engine = new GameEngine(canvasRef.current, { ...session, save, onSave, onFinish, onHud:setHud });
    engineRef.current = engine;
    const map = { a:'left', ArrowLeft:'left', d:'right', ArrowRight:'right', j:'shoot', ' ':'jump', q:'switch', e:'ability', g:'grenade', f:'shield' };
    const alternate = { h:'left', ArrowLeft:'left', l:'right', ArrowRight:'right', k:'shoot', ' ':'jump', q:'switch', e:'ability', g:'grenade', f:'shield' };
    const controls = save.settings.controls==='alternate' ? alternate : map;
    const keydown = e => {
      const key = e.key.length===1 ? e.key.toLowerCase() : e.key;
      if (['Escape','p','P'].includes(e.key)) { e.preventDefault(); if(!e.repeat) onPause(); return; }
      if (controls[key]) { e.preventDefault(); if (!e.repeat || ['left','right','shoot'].includes(controls[key])) engine.press(controls[key]); }
    };
    const keyup = e => { const key=e.key.length===1?e.key.toLowerCase():e.key; if(controls[key]) { e.preventDefault(); engine.release(controls[key]); } };
    const blur = () => engine.keys.clear();
    window.addEventListener('keydown',keydown); window.addEventListener('keyup',keyup); window.addEventListener('blur',blur);
    return () => { engine.destroy(); engineRef.current=null; window.removeEventListener('keydown',keydown); window.removeEventListener('keyup',keyup); window.removeEventListener('blur',blur); };
  }, [session.id]);
  useEffect(() => { engineRef.current?.setPaused(paused); }, [paused]);
  const health = Math.max(0, (hud.hp || 0) / (hud.maxHp || 100) * 100);
  return <div className="game-shell">
    <div className="game-topbar">
      <div className="game-brand">O<span>:</span>ZM <small>{save.hero==='justin'?'Justin Biboy':'Officer Dan'} · {session.mode==='story' ? LEVELS[session.level].name : 'Survival Mode'} · {save.settings.difficulty.toUpperCase()}</small></div>
      <div className="game-pills"><span>★ {hud.badges ?? save.badges}</span><span>SCORE {String(hud.score || 0).padStart(5,'0')}</span><span>{session.mode==='story' ? `WAVE ${hud.wave || 1}/${LEVELS[session.level].waves}` : `WAVE ${hud.wave || 1} · ${Math.floor((hud.time||0)/60)}:${String((hud.time||0)%60).padStart(2,'0')}`}</span></div>
      <button className="pause-icon" onClick={onPause} aria-label="Pause game">Ⅱ</button>
    </div>
    <div className="game-frame">
      <canvas ref={canvasRef} aria-label="Playable zombie arcade game" />
      {hud.boss>0 && <div className="boss-bar"><strong>ZOMBIE KING</strong><div><i style={{width:`${Math.max(0,hud.boss/hud.bossMax*100)}%`}} /></div></div>}
      {session.mode==='story' && <div className={`objective-tag ${hud.boss>0?'boss-active':''}`}>MISSION · {hud.boss>0 ? 'DEFEAT THE ZOMBIE KING' : `${session.level===2 ? 'REACH THE KING' : LEVELS[session.level].objective} · ${hud.remaining ?? 0} LEFT`}</div>}
      <div className="game-bottom">
        <div className="health-block"><div className="hud-label">HEALTH <b>{hud.hp ?? 100}/{hud.maxHp ?? 100}</b></div><div className="meter"><i style={{width:`${health}%`}} /></div></div>
        <div className="weapon-block"><small>{save.hero==='justin'?'SONG':'WEAPON'} <kbd>Q</kbd> SWITCH</small><strong>{save.hero==='justin'?MUSIC_WEAPON_NAMES[hud.weapon || 'pistol']:WEAPONS[hud.weapon || 'pistol'].name}</strong><span>{hud.ammo ?? '∞'} {save.hero==='justin'?'NOTES':'AMMO'}</span></div>
        <div className="abilities"><span><b>G</b> GRENADE <em>{hud.grenade ? `${hud.grenade}s` : 'READY'}</em></span><span><b>F</b> SHIELD <em>{hud.shieldActive ? 'ACTIVE' : hud.shield ? `${hud.shield}s` : 'READY'}</em></span><span><b>E</b> CHRIS <em>{hud.ability ? `${hud.ability}s` : 'READY'}</em></span></div>
      </div>
      {hud.rapid>0 && <div className="rapid-tag">RAPID FIRE · {hud.rapid}s</div>}
      {session.mode==='survival' && hud.combo>=5 && <div className="combo-tag">×{Math.min(5,1+Math.floor(hud.combo/5))} COMBO</div>}
      {paused && !result && <div className="game-overlay"><div className="overlay-panel"><div className="eyebrow">TAKE A BREATHER</div><h2>PAUSED</h2><p>The streets can wait. Your progress is safe.</p><Action onClick={onPause}>RESUME GAME →</Action><Action variant="secondary" onClick={onExit}>MAIN MENU</Action></div></div>}
      {result && <div className="game-overlay"><div className="overlay-panel"><div className="eyebrow">{result.win ? 'MISSION COMPLETE' : 'THE STREETS FIGHT BACK'}</div><h2>{result.win ? 'VICTORY!' : 'GAME OVER'}</h2><p>{result.win ? 'Another neighborhood gets its sunrise.' : 'Take a breath, upgrade, and return stronger.'}</p><div className="result-stats"><span><b>{result.score}</b>SCORE</span><span><b>{result.wave}</b>WAVES</span><span><b>{result.time}s</b>TIME</span></div>{session.mode==='survival' && <div className="best-score">PERSONAL BEST · {save.highScore} POINTS · {save.bestTime}s</div>}{result.win && session.mode==='story' && session.level<2 && <Action onClick={onNext}>NEXT MISSION →</Action>}<Action variant={result.win?'secondary':'primary'} onClick={onRetry}>PLAY AGAIN</Action><Action variant="secondary" onClick={onExit}>MAIN MENU</Action></div></div>}
    </div>
    <div className="touch-controls">
      <div className="touch-group move-group"><TouchButton label="◀" name="left" engineRef={engineRef}/><TouchButton label="▶" name="right" engineRef={engineRef}/><TouchButton label="JUMP" name="jump" engineRef={engineRef} className="jump"/></div>
      <div className="touch-group skill-group"><TouchButton label="Q" name="switch" engineRef={engineRef}/><TouchButton label="G" name="grenade" engineRef={engineRef}/><TouchButton label="F" name="shield" engineRef={engineRef}/><TouchButton label="E" name="ability" engineRef={engineRef}/><TouchButton label="FIRE" name="shoot" engineRef={engineRef} className="fire"/></div>
    </div>
  </div>;
}

export default function App() {
  const [save,setSave] = useState(loadSave);
  const [screen,setScreen] = useState('menu');
  const [session,setSession] = useState(null);
  const [paused,setPaused] = useState(false);
  const [result,setResult] = useState(null);
  const [hud,setHud] = useState({});
  const engineRef=useRef(null), sessionId=useRef(0);
  useEffect(()=>{ persistSave(save); audio.setSettings(save.settings); },[save]);
  const updateSave = value => setSave(structuredClone(value));
  const start = (mode,level=0) => { audio.unlock(); setResult(null); setPaused(false); setHud({}); sessionId.current++; setSession({id:sessionId.current,mode,level}); setScreen('game'); };
  const exit = () => { setSession(null); setResult(null); setPaused(false); setScreen('menu'); };
  const togglePause = () => { if(result) return; setPaused(p=>!p); };
  const buy = item => {
    const owned = item.type==='weapon' ? save.unlocked.includes(item.key) : save[item.key]>=item.max;
    const cost=item.cost+(item.type==='upgrade'?save[item.key]*40:0);
    if(owned || save.badges<cost) return;
    setSave(prev=>({ ...prev, badges:prev.badges-cost, ...(item.type==='weapon'?{unlocked:[...prev.unlocked,item.key]}:{[item.key]:prev[item.key]+1}) }));
    audio.play('pickup');
  };
  const setting = (key,value) => setSave(prev=>({...prev,settings:{...prev.settings,[key]:value}}));
  const selectHero = hero => setSave(prev=>({...prev,hero}));
  return <div className="app">
    {session ? <GameStage session={session} save={save} onSave={updateSave} onFinish={r=>{setResult(r);setPaused(false);}} hud={hud} setHud={setHud} engineRef={engineRef} paused={paused} onPause={togglePause} onExit={exit} result={result} onRetry={()=>start(session.mode,session.level)} onNext={()=>start('story',session.level+1)}/> : <>
      <header className="site-header"><button className="mini-brand" onClick={()=>setScreen('menu')}>O<span>:</span>ZM <small>ARCADE ORIGINAL</small></button><div className="header-right"><button className="hero-header-button" onClick={()=>setScreen('heroes')}>HERO: {save.hero==='justin'?'JUSTIN BIBOY':'OFFICER DAN'} ↗</button><span className="wallet">★ <b>{save.badges}</b> BADGES</span><button className="sound-toggle" aria-label="Toggle sound" onClick={()=>setting('sound',!save.settings.sound)}>{save.settings.sound?'♪ SOUND ON':'♪ MUTED'}</button></div></header>
      {screen==='menu' && <main className="menu-grid"><section className="hero-copy"><div className="eyebrow"><i/> AN ORIGINAL ARCADE ADVENTURE</div><h1>DAN30<span>:</span><br/><em>FIGHTING</em><br/>CRIME<span className="bang">!</span></h1><p>{save.hero==='justin'?'The streets are overrun. The jeepneys are stuck. One pop star is ready to turn the volume up.':'The streets are overrun. The jeepneys are stuck. One determined traffic enforcer has had enough.'}</p><div className="hero-actions"><Action onClick={()=>start('story',Math.min(save.completed,2))}>▶ &nbsp; PLAY GAME</Action><Action variant="secondary" onClick={()=>setScreen('levels')}>STORY MODE</Action></div><div className="hero-links"><button onClick={()=>start('survival')}>∞ SURVIVAL MODE {save.highScore>0 && `· BEST ${save.highScore}`}</button><button onClick={()=>setScreen('shop')}>★ WEAPONS & UPGRADES</button></div><div className="hero-links minor"><button onClick={()=>setScreen('heroes')}>CHOOSE HERO</button><button onClick={()=>setScreen('how')}>HOW TO PLAY</button><button onClick={()=>setScreen('settings')}>SETTINGS</button><a href="/mutants-preview.html">ENEMY GALLERY</a></div></section><section className="hero-art" aria-label="Illustrated zombie street scene"><div className="art-sun"/><div className="art-building b1"/><div className="art-building b2"/><div className="art-building b3"/><div className="art-sign">SARI-SARI</div><div className="art-road"/><div className="art-jeep"><span>JEEPNEY</span></div><img className="art-zombie z1" src="/assets/zombie-normal.png" alt="Illustrated zombie"/><img className="art-zombie z2" src="/assets/zombie-runner.png" alt="Illustrated running zombie"/><img className="art-officer" src={save.hero==='justin'?'/assets/justin-biboy-hero.png':'/assets/officer-hero.png'} alt={save.hero==='justin'?'Illustrated pop star ready to fight zombies':'Illustrated traffic enforcer ready to fight zombies'}/><div className="art-flash"/><div className="art-caption"><b>01 / BARANGAY OUTBREAK</b><span>THE CITY NEEDS A HERO.</span></div></section></main>}
      {screen!=='menu' && <main className="inner-page"><button className="back-link" onClick={()=>setScreen('menu')}>← BACK TO MAIN MENU</button>
        {screen==='heroes' && <><div className="section-heading"><div className="eyebrow">CHOOSE YOUR FIGHTER</div><h2>SELECT A HERO<span>.</span></h2><p>Your choice is saved and works in both Story and Survival modes.</p></div><div className="hero-select-grid"><article className={`hero-card ${save.hero==='officer'?'selected':''}`}><div className="hero-card-art officer-card"><img src="/assets/officer-hero.png" alt="Cartoon police officer"/></div><div className="hero-card-copy"><small>THE ENFORCER</small><h3>Officer Dan</h3><p>Uses four weapons to clear the streets.</p><Action onClick={()=>selectHero('officer')} disabled={save.hero==='officer'}>{save.hero==='officer'?'SELECTED ✓':'SELECT OFFICER DAN'}</Action></div></article><article className={`hero-card ${save.hero==='justin'?'selected':''}`}><div className="hero-card-art singer-card"><img src="/assets/justin-biboy-hero.png" alt="Illustrated pop star in a purple cardigan with a keytar"/><img className="hero-reference-face" src="/assets/justin-biboy-reference.png" alt="User-provided Justin Biboy reference portrait"/></div><div className="hero-card-copy"><small>THE POP STAR</small><h3>Justin Biboy</h3><p>Fires musical key notes, chords, rhythms, and bass drops.</p><Action onClick={()=>selectHero('justin')} disabled={save.hero==='justin'}>{save.hero==='justin'?'SELECTED ✓':'SELECT JUSTIN BIBOY'}</Action><a className="preview-link" href="/justin-preview.html">VIEW ANIMATED MODEL ↗</a></div></article></div><div className="hero-select-foot"><Action variant="secondary" onClick={()=>start('story',Math.min(save.completed,2))}>PLAY WITH SELECTED HERO →</Action></div></>}
        {screen==='levels' && <><div className="section-heading"><div className="eyebrow">THE CAMPAIGN</div><h2>STORY MODE<span>.</span></h2><p>Fight through three streets, clear the waves, and end the outbreak.</p></div><div className="level-grid">{LEVELS.map((l,i)=><article className={`level-card level-${i} ${i>save.completed?'locked':''}`} key={l.name}><div className="level-number">0{i+1} <span>{i<save.completed?'✓ CLEARED':i>save.completed?'LOCKED':'NEXT MISSION'}</span></div><div className="level-scene"><div className="scene-moon"/><div className="scene-houses"/><div className="scene-road"/></div><h3>{l.name}</h3><p>{l.place}</p><div className="level-foot"><span>{l.waves} WAVES {i===2?'· BOSS FIGHT':''}</span><Action disabled={i>save.completed} onClick={()=>start('story',i)}>{i>save.completed?'LOCKED':'PLAY →'}</Action></div></article>)}</div></>}
      {screen==='shop' && <><div className="section-heading"><div className="eyebrow">GEAR UP</div><h2>WEAPONS & UPGRADES<span>.</span></h2><p>Start with a pistol and shotgun. Earn badges to unlock more gear.</p></div><div className="shop-balance">★ <strong>{save.badges}</strong> AVAILABLE BADGES</div><div className="shop-grid">{purchases.map(item=>{const owned=item.type==='weapon'?save.unlocked.includes(item.key):save[item.key]>=item.max;const cost=item.cost+(item.type==='upgrade'?save[item.key]*40:0);return <article className="shop-card" key={item.key}><div className="shop-icon">{item.icon}</div><div className="shop-details"><small>{item.type==='upgrade'?`UPGRADE · TIER ${save[item.key]}/${item.max}`:'WEAPON'}</small><h3>{item.title}</h3><p>{item.desc}</p></div><Action variant="secondary" disabled={owned||save.badges<cost} onClick={()=>buy(item)}>{owned?'OWNED':`★ ${cost}`}</Action></article>})}</div><a className="preview-link" href="/flying-chris-preview.html">WATCH FLYING CHRIS ↗</a></>}
      {screen==='settings' && <><div className="section-heading"><div className="eyebrow">MAKE IT YOURS</div><h2>SETTINGS<span>.</span></h2><p>Choose a difficulty before starting a run. Sound starts after your first interaction.</p></div><div className="settings-panel"><label><span><b>Difficulty</b><small>Changes enemy health, damage, speed, and wave size on your next run</small></span><select value={save.settings.difficulty} onChange={e=>setting('difficulty',e.target.value)}><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label><label><span><b>Sound effects</b><small>Shots, pickups, and impact sounds</small></span><input type="checkbox" checked={save.settings.sound} onChange={e=>setting('sound',e.target.checked)}/></label><label><span><b>Music pulse</b><small>Subtle procedural arcade beat</small></span><input type="checkbox" checked={save.settings.music} onChange={e=>setting('music',e.target.checked)}/></label><label><span><b>Volume</b><small>{Math.round(save.settings.volume*100)}%</small></span><input type="range" min="0" max="1" step="0.05" value={save.settings.volume} onChange={e=>setting('volume',Number(e.target.value))}/></label><label><span><b>Keyboard layout</b><small>Choose your movement and fire keys</small></span><select value={save.settings.controls} onChange={e=>setting('controls',e.target.value)}><option value="standard">A / D + J</option><option value="alternate">H / L + K</option></select></label></div></>}
      {screen==='how' && <><div className="section-heading"><div className="eyebrow">FIELD MANUAL</div><h2>HOW TO PLAY<span>.</span></h2><p>Move, aim by facing the threat, and survive the wave.</p></div><div className="how-grid"><article><div className="how-icon">↔</div><h3>MOVE & JUMP</h3><p>A / D or arrows to move. Space jumps over ground attacks and low shots.</p></article><article><div className="how-icon">✹</div><h3>SHOOT & SWITCH</h3><p>Hold J to fire (K with alternate controls). Q switches between your starting pistol and shotgun, plus unlocked weapons.</p></article><article><div className="how-icon">◈</div><h3>FIGHT SMART</h3><p>G throws a grenade. F raises a shield for 2.5 seconds with a 10 second cooldown. E summons Flying Chris for an aerial bomb run every 30 seconds.</p></article><article><div className="how-icon">★</div><h3>GROW STRONGER</h3><p>Defeat zombies for badges. Collect health, ammo, rapid fire, and City weapon drops. Spend badges in the shop.</p></article></div><div className="tip-line">ON TOUCHSCREENS: USE THE ON-SCREEN BUTTONS · ESC / P TO PAUSE</div><Action onClick={()=>setScreen('levels')}>CHOOSE A MISSION →</Action></>}
      </main>}
      <footer className="site-footer"><span>FICTIONAL PARODY · ORIGINAL ART & SOUND</span><span>BUILT FOR THE BROWSER · V 1.0</span></footer>
    </>}
  </div>;
}
