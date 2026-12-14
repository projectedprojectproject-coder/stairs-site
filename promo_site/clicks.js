/* 승급의 계단 홍보 사이트 — 사람이 누른 횟수 세기 (Supabase).
 * 보내는 것은 횟수뿐이다: 업무 시작(start) · 체험판(demo) · 그 밖(other). 누가, 어디를 눌렀는지는 보내지 않는다. 쿠키도 없다.
 * KEY 는 공개해도 되는 열쇠(publishable)다: add_clicks 로 더하기만 되고, 읽기 · 고치기는 안 된다 (tools_clicks.sql).
 */
(function () {
  'use strict';
  var URL_ = 'https://jzizmornjrehbkdwutli.supabase.co', KEY = 'sb_publishable_qB_CuYYEvoPL4S6gRkQC8Q_ltt7X7ZR';
  if (!URL_ || !KEY || location.hostname !== 'idontwanttoclockin.vercel.app') return;
  if (navigator.webdriver || /bot|crawl|spider|headless|preview/i.test(navigator.userAgent)) return;   // 자동 프로그램은 빼고
  var n = { start: 0, demo: 0, other: 0 }, timer = 0;
  function send() {
    clearTimeout(timer); timer = 0;
    if (!(n.start + n.demo + n.other)) return;
    var body = JSON.stringify(n); n = { start: 0, demo: 0, other: 0 };
    fetch(URL_ + '/rest/v1/rpc/add_clicks', { method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: body }).catch(function () {});
  }
  document.addEventListener('click', function (e) {
    if (!e.isTrusted) return;   // 스크립트가 만든 클릭은 빼고
    var a = e.target.closest && e.target.closest('a[href]'), cta = a && a.closest('.cta');
    n[cta ? (a.classList.contains('btn-demo') ? 'demo' : 'start') : 'other']++;
    if (a) send(); else if (!timer) timer = setTimeout(send, 1000);   // 링크는 페이지를 떠나므로 바로, 나머지는 잠깐 모아서
  }, true);
  window.addEventListener('pagehide', send);
  document.addEventListener('visibilitychange', function () { if (document.hidden) send(); });
})();
