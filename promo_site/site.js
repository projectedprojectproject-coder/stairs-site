/* 승급의 계단 홍보 사이트 — 작은 스크립트 (없어도 페이지는 보인다) */
(function () {
  'use strict';

  // ---- TODO(호스팅): 게임을 웹에 올리면 여기에 주소를 넣는다 ----
  // 비워 두면 저장소 안의 웹 판(../demo_api/index.html)으로 연결된다.
  var HOSTED_PLAY_URL = '';   // 예: 'https://example.com/play/'

  var GAME_URL = HOSTED_PLAY_URL || '../demo_api/index.html';
  var TRIAL_FLOOR = 20;       // 체험판이 끝나는 층 (게임의 ?trial= 값)
  if (HOSTED_PLAY_URL) {
    document.querySelectorAll('a[data-play]').forEach(function (a) { a.href = HOSTED_PLAY_URL; });
  }

  // ---- 체험판 (페이지 안의 게임) ----
  var game = document.getElementById('trial-game'), end = document.getElementById('trial-end');
  if (game) {
    var want = GAME_URL + (GAME_URL.indexOf('?') < 0 ? '?' : '&') + 'trial=' + TRIAL_FLOOR;
    if (game.getAttribute('src') !== want) game.setAttribute('src', want);
    // "체험하기" 버튼: 체험판으로 내려가 게임에 키보드 초점을 준다 (첫 입력은 게임 화면에서 — 소리를 켜야 해서)
    document.querySelectorAll('a[href="#trial"]').forEach(function (a) {
      a.addEventListener('click', function () { setTimeout(function () { try { game.focus(); } catch (e) {} }, 400); });
    });
    var fs = document.getElementById('trial-fs');
    if (fs) fs.addEventListener('click', function () {
      var el = game.parentNode;
      var go = el.requestFullscreen || el.webkitRequestFullscreen;
      if (go) { var p = go.call(el); if (p && p.catch) p.catch(function () {}); }
      game.focus();
    });
    // 게임이 20층에서 판을 끝내면 알려 온다 (game.js: postMessage { stairs: 'trial-end' })
    window.addEventListener('message', function (e) {
      if (e.source !== game.contentWindow || !e.data || e.data.stairs !== 'trial-end') return;
      if (end) end.hidden = false;
    });
    if (end) end.addEventListener('click', function (e) { if (e.target === end) end.hidden = true; });
    window.addEventListener('blur', function () { if (end && document.activeElement === game) end.hidden = true; });   // 게임을 다시 누르면 (1층부터 다시 등) 안내를 접는다
  }

  // 자리표시 링크는 눌러도 페이지 맨 위로 튀지 않게
  document.querySelectorAll('a[data-todo]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
    a.title = 'TODO: 주소 정해지면 바꾸기 (' + a.getAttribute('data-todo') + ')';
  });

  // ---- 구조조정 한마디: demo_api/game.js 의 TAUNTS 에서 골라 옮긴 문장 (그대로) ----
  var TAUNTS = [
    '수고하셨어요. 짐은 박스에 담아 두시면 돼요',
    '이 정도면 인사팀도 할 말이 없겠네요',
    '사원증은 1층 안내데스크에 반납해 주세요',
    '다음 분기에는 좀 더 기대해 볼게요',
    '열정은 잘 봤어요. 결과는, 네',
    '회사는 기다려 주지 않아요. 저도 그렇고요',
    '다시 하시게요? 의지 하나는 인정할게요',
    '괜찮아요, 다들 처음엔 그래요. 대부분은요',
  ];
  var box = document.querySelector('.taunt'), line = document.getElementById('taunt');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (box && line && !reduce) {
    var i = 0;
    setInterval(function () {
      box.classList.add('fade');
      setTimeout(function () {
        i = (i + 1) % TAUNTS.length;
        line.textContent = TAUNTS[i];
        box.classList.remove('fade');
      }, 350);
    }, 3600);
  }
})();
