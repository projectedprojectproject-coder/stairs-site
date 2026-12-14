/* 승급의 계단 홍보 사이트 — 배경 음악 켜기 · 끄기
 * 음악(assets/office_beat.mp3)은 tools_office_beat.js 로 합성해 tools_render_music.py 로 뽑은 것.
 * 브라우저가 소리를 막아 두므로 첫 클릭이나 키 입력 때 시작한다. 위 막대의 단추로 끄고 켜며, 끈 것은 기억한다.
 */
(function () {
  'use strict';
  var SRC = new URL('assets/office_beat.mp3', document.currentScript.src).href, VOLUME = 0.55;
  var LEAD = 1, LOOP = 16 * 4 * 60 / 76;   // 파일 앞뒤 1초는 이음매용 덧댐, 한 바퀴는 76 BPM 16마디
  var Ctx = window.AudioContext || window.webkitAudioContext;

  var btn = document.getElementById('mute');
  if (!btn) return;
  if (!Ctx || !window.fetch) { btn.hidden = true; return; }

  var ctx = null, vol = null, loading = false, on = false, muted = false;
  try { muted = localStorage.getItem('stairs-music') === 'off'; } catch (e) {}

  function show() { btn.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  function fade(v) { vol.gain.cancelScheduledValues(ctx.currentTime); vol.gain.setTargetAtTime(v, ctx.currentTime, 0.08); }
  function play() {
    on = true; show();
    if (!ctx) { ctx = new Ctx(); vol = ctx.createGain(); vol.gain.value = 0; vol.connect(ctx.destination); }
    ctx.resume();   // 누른 그 순간에 불러야 브라우저가 소리를 풀어 준다
    if (loading) { fade(VOLUME); return; }
    loading = true;
    fetch(SRC).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function (a) {
      return new Promise(function (ok, no) { ctx.decodeAudioData(a, ok, no); });
    }).then(function (b) {
      var s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = LEAD; s.loopEnd = LEAD + LOOP;
      s.connect(vol); s.start(0, LEAD);
      if (on) fade(VOLUME);
    }, function () { loading = false; on = false; show(); });
  }
  function stop() { on = false; show(); if (ctx) fade(0); }

  // 10번 잇달아 누르면 만든 사람들 페이지의 고치기 창 (열쇠는 서버가 확인한다). 짝수 번이라 음악은 원래대로 돌아온다
  var ROOT = new URL('.', document.currentScript.src).href, presses = 0, lastPress = 0;
  btn.addEventListener('click', function () {
    var now = Date.now(); presses = now - lastPress < 900 ? presses + 1 : 1; lastPress = now;
    if (presses === 10) { presses = 0; setTimeout(function () { if (window.StairsAdmin) window.StairsAdmin(); else location.href = ROOT + 'creators/' + location.search + '#edit'; }, 0); }
    if (on) stop(); else play();
    muted = !on;
    try { localStorage.setItem('stairs-music', on ? 'on' : 'off'); } catch (e) {}
  });
  // 첫 입력 때 시작 (전에 꺼 두었으면 시작하지 않는다). 아이폰은 빈 곳을 누르면 click 이 안 오므로 touchend 도 듣고,
  // 밀기처럼 소리가 안 풀리는 입력이면 정말 소리가 날 때까지 다음 입력에서 다시 시도한다
  var EVENTS = ['click', 'touchend', 'keydown'];
  function first(e) {
    if (muted || btn.contains(e.target)) { off(); return; }
    if (e.type === 'keydown' && /^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key)) return;
    if (!on) play(); else ctx.resume();
    if (ctx.state === 'running') off(); else ctx.onstatechange = function () { if (ctx.state === 'running') off(); };
  }
  function off() { EVENTS.forEach(function (n) { document.removeEventListener(n, first); }); }
  EVENTS.forEach(function (n) { document.addEventListener(n, first); });
  // 다른 탭으로 가면 쉬고, 돌아오면 잇는다
  document.addEventListener('visibilitychange', function () { if (ctx) { if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); } });

  show();
})();
