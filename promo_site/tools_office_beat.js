/* 배경 음악(assets/office_beat.mp3)을 만드는 신시사이저 — 야근하는 사무실의 음산한 비트. 샘플 없이 Web Audio 로만 만든다.
 * 소리: 형광등 웅웅거림, 낮은 드론, 도장 찍는 킥, 스테이플러 스네어, 키보드 하이햇, 벽시계, 음이 처진 전자 피아노, 멀리서 울리는 전화.
 * 그리는 데 20초쯤 걸려서 미리 파일로 만들어 둔다: tools_render_music.py
 */
(function () {
  'use strict';
  var BPM = 76, STEP = 60 / BPM / 4, BARS = 16, LOOP = BARS * 16 * STEP, TAIL = 4;
  var Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;

  function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  // 한 바퀴를 그린다. 끝에 남는 울림(TAIL)은 앞머리에 더해 이음매를 없앤다
  function render() {
    var rate = 44100, n = Math.round(LOOP * rate);
    var c = new Offline(2, n + TAIL * rate, rate);
    var seed = 30;   // 늘 같은 곡이 나오게
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

    var out = c.createGain(); out.gain.value = 0.8;
    var comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
    out.connect(comp); comp.connect(c.destination);

    var noise = c.createBuffer(1, rate * 2, rate), nd = noise.getChannelData(0);
    for (var i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;

    // 빈 사무실 울림
    var ir = c.createBuffer(2, rate * 2.4, rate);
    for (var ch = 0; ch < 2; ch++) {
      var d = ir.getChannelData(ch);
      for (i = 0; i < d.length; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / d.length, 3.2);
    }
    var room = c.createConvolver(); room.buffer = ir;
    var roomLow = c.createBiquadFilter(); roomLow.type = 'lowpass'; roomLow.frequency.value = 2400;
    room.connect(roomLow); roomLow.connect(out);

    function voice(t, peak, attack, len, pan, send) {
      var g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      if (p.pan) p.pan.value = pan || 0;
      g.connect(p); p.connect(out);
      if (send) { var s = c.createGain(); s.gain.value = send; p.connect(s); s.connect(room); }
      return g;
    }
    function osc(type, f, t, len, dest) {
      var o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
      o.connect(dest); o.start(t); o.stop(t + len + 0.05); return o;
    }
    function hiss(t, len, type, f, q, dest) {
      var s = c.createBufferSource(), b = c.createBiquadFilter();
      s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q;
      s.connect(b); b.connect(dest); s.start(t, rnd() * 1.5, len + 0.05);
    }

    function stamp(t, v) {              // 킥: 책상에 내리찍는 도장
      osc('sine', 130, t, 0.4, voice(t, 0.62 * v, 0.003, 0.38, 0, 0.05)).frequency.exponentialRampToValueAtTime(42, t + 0.11);
      hiss(t, 0.04, 'lowpass', 900, 0.7, voice(t, 0.35 * v, 0.001, 0.04, 0, 0.1));
    }
    function stapler(t, v) {            // 스네어: 철컥, 두 번에 나눠
      hiss(t, 0.05, 'bandpass', 2600, 1.4, voice(t, 1.5 * v, 0.001, 0.05, 0.1, 0.25));
      hiss(t + 0.035, 0.16, 'bandpass', 1500, 0.8, voice(t + 0.035, 1.7 * v, 0.001, 0.16, 0.1, 0.4));
      osc('triangle', 190, t + 0.035, 0.1, voice(t + 0.035, 0.3 * v, 0.001, 0.1, 0.1, 0.2));
    }
    function key(t, v) {                // 하이햇: 키보드
      hiss(t, 0.03, 'bandpass', 3200 + rnd() * 2600, 2.2, voice(t, 1.5 * v, 0.001, 0.03, -0.35 + rnd() * 0.3, 0.06));
    }
    function clock(t, tock) {           // 벽시계
      osc('square', tock ? 1500 : 1950, t, 0.02, voice(t, 0.09, 0.001, 0.022, 0.55, 0.5));
    }
    function bass(t, m, len) {
      var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(520, t); f.frequency.exponentialRampToValueAtTime(140, t + len); f.Q.value = 3;
      f.connect(voice(t, 0.24, 0.012, len, 0, 0));
      osc('sawtooth', hz(m), t, len, f); osc('square', hz(m) * 1.006, t, len, f);
    }
    function piano(t, m, v, len) {      // 전자 피아노: 음이 조금씩 처진다
      var g = voice(t, 0.2 * v, 0.006, len, 0.2, 0.55);
      [[1, 1], [2.003, 0.35], [3.99, 0.12]].forEach(function (h) {
        var a = c.createGain(); a.gain.value = h[1]; a.connect(g);
        osc('sine', hz(m) * h[0], t, len, a).detune.linearRampToValueAtTime(-28, t + len);
      });
    }
    function drone(t, notes, len) {
      notes.forEach(function (m, k) {
        var f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(260, t);
        f.frequency.linearRampToValueAtTime(620, t + len / 2); f.frequency.linearRampToValueAtTime(260, t + len);
        var g = c.createGain(), p = voice(t, 1, 0.001, len * 60, k % 2 ? 0.4 : -0.4, 0.5);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.9); g.gain.setValueAtTime(0.05, t + len - 0.5); g.gain.linearRampToValueAtTime(0, t + len + 0.7);
        f.connect(g); g.connect(p);
        osc('sawtooth', hz(m), t, len + 0.7, f).detune.value = -9; osc('sawtooth', hz(m), t, len + 0.7, f).detune.value = 8;
      });
    }
    function phone(t) {                 // 아무도 안 받는 전화
      for (var r = 0; r < 2; r++) for (var k = 0; k < 9; k++) {
        var at = t + r * 0.85 + k * 0.05;
        osc('sine', k % 2 ? 1180 : 940, at, 0.05, voice(at, 0.05, 0.004, 0.06, -0.7, 1.2));
      }
    }

    // 형광등: 한 바퀴 내내. 주파수를 한 바퀴에 딱 맞춰 끝과 처음이 이어진다
    [[120, 0.011], [240, 0.007], [360, 0.004]].forEach(function (h) {
      var g = c.createGain(); g.gain.value = h[1]; g.connect(out);
      var o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = Math.round(h[0] * LOOP) / LOOP;
      o.connect(g); o.start(0); o.stop(LOOP);
    });

    // Dm - Bb - Gm - A (두 마디씩, 두 번). 라단조에 반음 처진 미♭을 섞어 불길하게
    var ROOT = [38, 34, 31, 33];
    var PAD = [[50, 57, 65], [46, 53, 62], [43, 58, 62], [45, 57, 61]];
    var TUNE = [   // [마디 안 자리(16분), 음]
      [[0, 74], [6, 77], [12, 75]], [[4, 74], [10, 69]],
      [[0, 74], [6, 77], [12, 76]], [[4, 74], [10, 70]],
      [[0, 70], [6, 74], [12, 75]], [[4, 74], [10, 67]],
      [[0, 69], [6, 73], [12, 76]], [[2, 75], [8, 73], [12, 69]]
    ];
    for (var bar = 0; bar < BARS; bar++) {
      var t0 = bar * 16 * STEP, ci = (bar >> 1) % 4, second = bar >= 8;
      var at = function (s) { return t0 + s * STEP + (s % 2 ? STEP * 0.14 : 0); };   // 살짝 절뚝이는 박
      if (bar % 2 === 0) drone(t0, PAD[ci], 32 * STEP);
      [0, 7, 10].forEach(function (s, k) { stamp(at(s), k ? 0.65 : 1); });
      [4, 12].forEach(function (s) { stapler(at(s), 1); });
      if (bar % 4 === 3) { stapler(at(14), 0.45); stapler(at(15), 0.6); }
      for (var s = 0; s < 16; s++) if (s % 2 === 0 || rnd() < (second ? 0.55 : 0.3)) key(at(s), s % 4 === 2 ? 1 : 0.45 + rnd() * 0.35);
      for (s = 0; s < 4; s++) clock(t0 + s * 4 * STEP, s % 2);
      [[0, 0, 3], [3, 0, 2], [7, 12, 2], [10, 0, 3], [14, second ? 1 : 0, 2]].forEach(function (b) { bass(at(b[0]), ROOT[ci] + b[1], b[2] * STEP * 1.1); });
      TUNE[bar % 8].forEach(function (p) { piano(at(p[0]), p[1], 1, 1.7); if (second) piano(at(p[0]), p[1] - 12, 0.6, 1.5); });
    }
    phone(6 * 16 * STEP + 8 * STEP); phone(14 * 16 * STEP + 8 * STEP);

    return new Promise(function (ok, no) {
      c.oncomplete = function (e) { ok(e.renderedBuffer); };
      var p = c.startRendering(); if (p && p.catch) p.catch(no);
    }).then(function (b) {
      var loop = c.createBuffer(2, n, rate);
      for (var ch = 0; ch < 2; ch++) {
        var src = b.getChannelData(ch), dst = loop.getChannelData(ch);
        dst.set(src.subarray(0, n));
        for (var i = n; i < src.length; i++) dst[i - n] += src[i];
      }
      return loop;
    });
  }

  window.officeBeat = render;
})();
