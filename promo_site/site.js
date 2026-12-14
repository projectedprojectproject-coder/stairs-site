/* 승급의 계단 홍보 사이트 — 작은 스크립트 (없어도 페이지는 보인다) */
(function () {
  'use strict';
  var ROOT = new URL('.', document.currentScript.src).href;   // 사이트 맨 위 (agents/ 같은 아래 페이지에서도)
  var META = document.documentElement.getAttribute('data-meta') || 'meta';   // 탭 제목 · 설명 열쇠 (페이지마다)

  // 자리표시 링크는 눌러도 페이지 맨 위로 튀지 않게
  document.querySelectorAll('a[data-todo]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
    a.title = 'TODO: 주소 정해지면 바꾸기 (' + a.getAttribute('data-todo') + ')';
  });

  // ---- 언어: 한국어(원본) · English · 中文 ----
  // 고른 언어는 기억한다. ?lang=ko|en|zh 로 바로 열 수도 있다. 처음 오면 브라우저 언어(한국어·중국어, 그 밖은 영어)
  var DICT = window.STAIRS_I18N || {};
  var LANGS = ['ko', 'en', 'zh'], HTML_LANG = { ko: 'ko', en: 'en', zh: 'zh-Hans' };
  var KOM = DICT.ko || {};   // 탭 제목·설명의 한국어 (i18n.js) — 영어·중국어 공유 페이지에서 한국어로 바꿀 때도 맞게
  var KO = { title: KOM[META + '.title'] || document.title, desc: KOM[META + '.desc'] || (document.querySelector('meta[name=description]') || {}).content };
  var nodes = [].slice.call(document.querySelectorAll('[data-i18n]'));
  nodes.forEach(function (el) { el._ko = el.innerHTML; });
  var attrNodes = [].slice.call(document.querySelectorAll('[data-i18n-alt],[data-i18n-title]'));
  attrNodes.forEach(function (el) { el._koAlt = el.getAttribute('alt'); el._koTitle = el.getAttribute('title'); });

  var lang = 'ko';

  function setLang(l) {
    if (LANGS.indexOf(l) < 0) l = 'ko';
    lang = l;
    var d = l === 'ko' ? null : (DICT[l] || {});
    document.documentElement.lang = HTML_LANG[l];
    nodes.forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      el.innerHTML = d && d[k] != null ? d[k] : el._ko;
    });
    attrNodes.forEach(function (el) {
      var ka = el.getAttribute('data-i18n-alt'), kt = el.getAttribute('data-i18n-title');
      if (ka) el.setAttribute('alt', d && d[ka] != null ? d[ka] : el._koAlt);
      if (kt) el.setAttribute('title', d && d[kt] != null ? d[kt] : el._koTitle);
    });
    document.title = d && d[META + '.title'] ? d[META + '.title'] : KO.title;
    var md = document.querySelector('meta[name=description]');
    if (md) md.setAttribute('content', d && d[META + '.desc'] ? d[META + '.desc'] : KO.desc);
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === l ? 'true' : 'false');
    });
    document.querySelectorAll('a[data-page]').forEach(function (a) { a.setAttribute('href', ROOT + a.getAttribute('data-page') + '?lang=' + l); });   // 다른 페이지도 같은 언어로
    try { localStorage.setItem('stairs-lang', l); } catch (e) {}
  }
  // 주소에 ?lang= 을 맞춰 둔다: 주소를 복사해 공유하면 그 언어의 미리보기(page.en.html · page.zh.html 의 og 태그)가 뜬다
  function syncUrl(l) {
    if (!window.history || !history.replaceState) return;
    var s = location.search.replace(/([?&])lang=[^&]*&?/, '$1').replace(/[?&]$/, '');
    s += (s ? '&' : '?') + 'lang=' + l;
    try { history.replaceState(null, '', location.pathname + s + location.hash); } catch (e) {}
  }
  var q = (location.search.match(/[?&]lang=(ko|en|zh)/) || [])[1];
  var page = { en: 'en', 'zh-Hans': 'zh' }[document.documentElement.lang];   // page.en.html · page.zh.html 은 그 언어로 연다
  var saved = null; try { saved = localStorage.getItem('stairs-lang'); } catch (e) {}
  var nav = (navigator.language || '').toLowerCase();
  setLang(q || page || saved || (nav.indexOf('ko') === 0 ? 'ko' : nav.indexOf('zh') === 0 ? 'zh' : 'en'));
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); syncUrl(lang); });
  });
})();
