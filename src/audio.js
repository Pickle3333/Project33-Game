export class AudioManager {
  constructor() {
    this.ctx = null;
    this.started = false;
    this.lastStep = 0;
    this.stepInterval = 0.48;
  }

  start() {
    if (this.started) return;
    this.ctx = new AudioContext();
    this.started = true;
    this._startDrone();
  }

  _startDrone() {
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc1.type = 'sawtooth';
    osc1.frequency.value = 38;
    osc2.type = 'sine';
    osc2.frequency.value = 57;

    filter.type = 'lowpass';
    filter.frequency.value = 120;
    filter.Q.value = 2;

    gain.gain.value = 0.018;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start();
    osc2.start();

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 0.006;
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    lfo.start();
  }

  playFootstep() {
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.08;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.15));
    }

    const source = this.ctx.createBufferSource();
    source.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    const delay = this.ctx.createDelay();
    delay.delayTime.value = 0.25;
    const delayGain = this.ctx.createGain();
    delayGain.gain.value = 0.25;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    gain.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(this.ctx.destination);

    source.start(now);
  }

  updateFootsteps(moving, delta) {
    if (!moving || !this.ctx) return;
    this.lastStep += delta;
    if (this.lastStep >= this.stepInterval) {
      this.lastStep = 0;
      this.playFootstep();
    }
  }
}