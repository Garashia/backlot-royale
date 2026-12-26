// Backlot Royale — original score and effects. All clocks below use audio seconds.
const sfx = (() => {
  let ctx, output, band, foley, noise, strings, reed;
  let muted = false, playing = false, studio = false;
  let beat = 0, next = 0;
  const last = Object.create(null);
  const random = (a, b) => a + Math.random() * (b - a);
  const hz = n => 440 * 2 ** ((n - 69) / 12);

  function bus(dest, volume) {
    const g = ctx.createGain();
    g.gain.value = volume;
    g.connect(dest);
    return g;
  }

  // Leave a short tail to avoid clicks on pause, mute, and returning to play.
  function fade(node, level) {
    const gain = node.gain;
    gain.cancelScheduledValues(ctx.currentTime);
    gain.setTargetAtTime(level, ctx.currentTime, .014);
  }

  function start() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!ctx) {
      try { ctx = new Audio(); } catch { return; }
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -11;
      limiter.ratio.value = 5;
      limiter.knee.value = 8;
      limiter.attack.value = .004;
      limiter.release.value = .13;
      limiter.connect(ctx.destination);
      output = bus(limiter, muted ? 0 : .8);
      band = bus(output, playing ? .22 : 0);
      foley = bus(output, .81);
      // Single short canyon reflection, deliberately absent from the drums.
      const echo = ctx.createDelay(.5);
      echo.delayTime.value = .154;
      echo.connect(bus(band, .18));
      strings = bus(band, 1);
      strings.connect(echo);

      const wave = overtones => ctx.createPeriodicWave(new Float32Array(overtones.length),
                                                        new Float32Array(overtones));
      strings.wave = wave([0, 1, .37, .15, .14, .12, .06, .03, .1, .045, .015, .02]);
      reed = wave([0, 1, .3, .48, .16, .17, .07, .13, .04]);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = random(-1, 1);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  function mute(value) {
    muted = value;
    if (ctx) fade(output, muted ? 0 : .8);
  }

  function voice(src, dest, t, length, level, attack, filter) {
    const env = bus(dest, 0);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level, t + attack);
    env.gain.exponentialRampToValueAtTime(.00005, t + length);
    if (filter) src.connect(filter).connect(env);
    else src.connect(env);
    if (filter) src.start(t, Math.random() * .65);
    else src.start(t);
    src.stop(t + length + .004);
  }

  function tone(out, t, wave, from, to, length, level, attack = .002, glide = .8) {
    const osc = ctx.createOscillator();
    if (typeof wave === 'string') osc.type = wave;
    else osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length * glide);
    voice(osc, out, t, length, level, attack);
  }

  function hiss(out, t, cutoff, length, level, type = 'lowpass', attack = .001) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = cutoff;
    filter.Q.value = type === 'bandpass' ? 1.4 : .7;
    voice(src, out, t, length, level, attack, filter);
  }

  function play(name, volume = 1) {
    if (!ctx || muted || !(volume > 0)) return;
    if (ctx.state !== 'running' && name !== 'start' && name !== 'click') return;
    const t = ctx.currentTime;
    // A whole flock can fire or panic in the same frame.
    const gap = ({ enemy: .045, panic: .12, hurt: .08, hit: .03, crack: .065 })[name] || .012;
    if (t - last[name] < gap) return;
    last[name] = t;
    const pitch = random(.94, 1.06);
    const note = (dt, a, b, d, v, w = 'triangle', attack = .002, glide = .65) =>
      tone(foley, t + dt, w, a, b, d, v * volume, attack, glide);
    const burst = (dt, f, d, v, type, a) => hiss(foley, t + dt, f, d, v * volume, type, a);
    const chime = (dt, n, v = .23, d = .32) => {
      note(dt, hz(n), hz(n), d, v, 'sine');
      note(dt, hz(n) * 2.02, hz(n) * 2, d * .38, v * .38, 'sine');
    };
    const clack = (dt, f, v) => {
      burst(dt, f * 2.5, .071, v, 'bandpass');
      note(dt, f, f * .61, .07, v * .55, 'triangle');
    };
    switch (name) {
      case 'click':
        clack(0, 850, .34);
        note(.019, 820, 1190, .07, .12);
        break;
      case 'start':
        [57, 64, 69, 72, 76].forEach((n, i) =>
          note(.06 * i, hz(n) * .95, hz(n), .32, .24, strings.wave, .005, .08));
        clack(0, 480, .45);
        break;
      case 'shot':
        burst(0, 5100, .091, .67);
        burst(.009, 840, .32, .86);
        note(.001, 270 * pitch, 59, .23, .62, 'triangle', .002, .46);
        note(.018, 106 * pitch, 44, .19, .3, 'sine');
        // A springy twang and a late metallic casing ping.
        note(.023, 1060 * pitch, 440 * pitch, .16, .106, strings.wave);
        burst(.103, 1450, .16, .17);
        clack(.169, 1050 * pitch, .12);
        break;
      case 'enemy':
        burst(0, 1950, .17, .31);
        note(0, 375 * pitch, 92, .189, .21);
        note(.018, 820 * pitch, 305, .113, .068, strings.wave);
        break;
      case 'hit':
        clack(0, 1350, .43);
        note(.002, 575, 260, .088, .24);
        chime(.012, 88, .185, .135);
        break;
      case 'hurt':
        burst(0, 630, .24, .72);
        note(0, 230, 52, .28, .5, reed);
        note(.042, 136, 44, .34, .34);
        break;
      case 'reload':
        clack(0, 490, .42);
        for (let i = 0; i < 6; i++) clack(.105 + .051 * i, 1250 - 64 * i, .18);
        clack(.48, 570, .41);
        clack(.54, 855, .3);
        chime(.55, 83, .09, .17);
        break;
      case 'dash':
        burst(0, 1400, .29, .53, 'bandpass', .059);
        burst(.063, 570, .32, .52);
        note(0, 119, 295, .25, .25, 'sine', .046);
        break;
      case 'panic':
      case 'ko': {
        const ko = name === 'ko';
        const f = (ko ? 570 : 455) * random(.79, 1.22);
        note(0, f, f * 1.71, .093, .215, reed, .007, .54);
        note(.102, f * 1.48, f * .82, .099, .24, reed, .005);
        if (ko) {
          note(.178, f * 1.63, f * .26, .52, .36, reed, .035);
          burst(.193, 1750, .41, .18, 'bandpass');
          chime(.38, 79, .15);
          chime(.48, 84, .18);
        }
        break;
      }
      case 'crack':
        clack(0, 520 * pitch, .67);
        burst(.02, 1950, .21, .5);
        clack(.063, 825 * pitch, .39);
        note(.03, 345, 189, .23, .21, strings.wave);
        break;
      case 'crash':
        burst(0, 3600, .28, .73);
        burst(.04, 510, 1.15, 1.24, 'lowpass', .071);
        note(.03, 145, 36, .91, .56, 'triangle', .044);
        note(.037, 71, 43, .95, .5, 'sine', .03);
        for (let i = 0; i < 18; i++) {
          const u = i / 18;
          clack(.019 + u * u + random(0, .037), random(350, 1340), .54 * (1 - u * .86));
        }
        burst(.293, 1250, 1.18, .53);
        break;
      case 'cut':
        clack(0, 650, .38);
        clack(.096, 310, .79);
        burst(.096, 4100, .17, .42);
        break;
      case 'pickup':
        [76, 81, 88].forEach((n, i) => chime(i * .069, n, .22));
        break;
      case 'win':
        [57, 64, 69, 73, 76, 81].forEach((n, i) => {
          const dt = [.0, .092, .188, .3, .57, .755][i];
          note(dt, hz(n) * .93, hz(n), .64, .31, strings.wave, .008, .055);
          chime(dt, n + 12, .118, .79);
        });
        [45, 52, 57, 61, 64].forEach((n, i) => note(.755 + i * .013, hz(n), hz(n), 1.4, .24, reed));
        break;
      case 'lose':
        [64, 62, 60, 57].forEach((n, i) =>
          note(i * .21, hz(n), hz(n) * (i === 3 ? .61 : .94), i === 3 ? 1.09 : .38, .36, reed, .037));
        break;
    }
  }

  // Eight bars of swung eighths. The soundstage shifts from spare guitar and
  // whistle to honky-tonk reeds with a double-time washboard shuffle.
  const chords = [
    [45, 52, 57, 60, 64], [45, 52, 57, 60, 64],
    [38, 45, 53, 57, 62], [45, 52, 57, 60, 64],
    [41, 48, 53, 57, 60], [40, 47, 52, 56, 62],
    [45, 52, 57, 60, 64], [40, 47, 52, 56, 62]
  ];
  const lead = [
    [76, 0, 0, 72, 69, 0, 0, 0], [0, 0, 64, 67, 69, 0, 0, 0],
    [74, 0, 0, 77, 76, 0, 74, 0], [72, 0, 69, 0, 0, 0, 0, 0],
    [69, 0, 72, 0, 77, 0, 76, 0], [71, 0, 68, 0, 64, 0, 0, 0],
    [0, 0, 0, 64, 69, 0, 72, 0], [71, 0, 0, 0, 0, 0, 68, 71]
  ];

  function step(t) {
    const i = beat % 8, bar = (beat >> 3) % 8;
    const chord = chords[bar];
    if (i % 4 === 0) {
      const bass = hz(chord[i === 0 ? 0 : 1]);
      tone(band, t, 'triangle', bass * 1.14, bass, .39, .47, .005, .08);
      tone(band, t, 'sine', 129, 47, .15, .29);
    }
    if (i % 4 === 2) {
      for (let j = 2; j < 5; j++) {
        const f = hz(chord[j]);
        tone(strings, t + .013 * (j - 2), strings.wave, f * 1.02, f, .29, .205, .003, .12);
      }
      hiss(band, t, 3200, .115, studio ? .34 : .16, 'bandpass');
    }
    if (i % 4 === 3 || (studio && i % 2 === 1)) {
      tone(band, t, 'triangle', 680, 354, .043, .185);
      hiss(band, t, 5400, .061, .135, 'bandpass');
    }
    const n = lead[bar][i];
    if (n && (studio || beat % 128 < 64 || bar % 2)) {
      const f = hz(n);
      tone(strings, t, studio ? reed : 'sine', f * .91, f, studio ? .246 : .51,
           studio ? .216 : .18, .024, .094);
    }
    beat = (beat + 1) % 128;
  }

  function update(active, backstage) {
    if (playing !== active || studio !== backstage) {
      playing = active;
      studio = backstage;
      if (ctx) {
        fade(band, playing ? .22 : 0);
        next = ctx.currentTime + .047;
      }
      beat = 0;
    }
    if (!ctx || muted || !playing || ctx.state !== 'running') return;
    if (next < ctx.currentTime) next = ctx.currentTime + .012;
    while (next < ctx.currentTime + .108) {
      const swing = beat % 2 ? .88 : 1.12;
      step(next);
      next += swing * 30 / (studio ? 152 : 115);
    }
  }
  return {start, mute, play, update};
})();
