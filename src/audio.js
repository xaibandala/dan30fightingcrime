export class ArcadeAudio {
  constructor() { this.ctx = null; this.settings = { sound: true, music: true, volume: .55 }; this.musicTimer = 0; }
  unlock() { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); }
  setSettings(settings) { this.settings = settings; }
  tone(freq, duration, type = 'square', gain = .1, end = freq, category = 'sound') {
    if (!this.settings[category] || !this.ctx) return;
    const now = this.ctx.currentTime, osc = this.ctx.createOscillator(), amp = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(Math.max(20, freq), now); osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), now + duration);
    amp.gain.setValueAtTime(Math.max(.0001, gain * this.settings.volume), now);
    amp.gain.exponentialRampToValueAtTime(.0001, now + duration);
    osc.connect(amp).connect(this.ctx.destination); osc.start(now); osc.stop(now + duration + .01);
  }
  play(name) {
    const sounds = {
      pistol: [420,.075,'square',.08,130], shotgun: [170,.18,'sawtooth',.13,45], rifle: [540,.045,'square',.07,230], rocket: [210,.23,'sawtooth',.13,35],
      hit: [160,.06,'triangle',.06,70], hurt: [110,.24,'sawtooth',.12,45], switch: [430,.08,'sine',.08,650], jump: [260,.16,'triangle',.07,480],
      explosion: [100,.38,'sawtooth',.16,26], badge: [700,.12,'sine',.07,1000], pickup: [530,.16,'sine',.08,900],
      victory: [600,.36,'triangle',.11,1200], defeat: [240,.5,'triangle',.12,65], menu: [510,.07,'sine',.06,740], grenade: [240,.17,'sawtooth',.09,70], sonic: [680,.18,'sine',.09,290], shield: [390,.22,'sine',.09,820], shieldHit: [780,.08,'triangle',.06,460]
    };
    if (sounds[name]) this.tone(...sounds[name]);
  }
  playNote(weapon) {
    const notes = { pistol: [523,.12], shotgun: [392,.22], rifle: [659,.09], rocket: [196,.4] };
    const [pitch,duration] = notes[weapon] || notes.pistol;
    this.tone(pitch,duration,'triangle',weapon === 'rocket' ? .14 : .08,pitch*1.5);
  }
  tickMusic(dt, active) {
    if (!active || !this.settings.music || !this.ctx) return;
    this.musicTimer -= dt;
    if (this.musicTimer <= 0) { this.musicTimer = .34; const note = [110,110,146,110,164,146,98,110][Math.floor(this.ctx.currentTime * 2.94) % 8]; this.tone(note, .13, 'triangle', .015, note, 'music'); }
  }
}

export const audio = new ArcadeAudio();
