/* 승급의 계단 홍보 사이트 — 피드백 벽 (포스트잇). 글은 Supabase 의 feedback_notes 에 있고, 붙이면 바로 모두에게 보인다.
 * 가리려면 Supabase > Table Editor > feedback_notes 에서 hidden 을 켠다. 길이 · 링크 · 자주 쓰기 제한은 add_note 가 건다 (tools_feedback.sql).
 * KEY 는 공개해도 되는 열쇠다: 보이는 쪽지 읽기와 add_note 만 된다.
 */
(function () {
  'use strict';
  var API = 'https://jzizmornjrehbkdwutli.supabase.co/rest/v1/', KEY = 'sb_publishable_qB_CuYYEvoPL4S6gRkQC8Q_ltt7X7ZR', PAGE = 40, MAX = 200;
  var UI = {
    ko: { body: '여기에 적어 주세요', name: '이름 (안 써도 됩니다)', anon: '익명', color: '색', go: '붙이기', more: '더 보기', none: '아직 붙은 쪽지가 없습니다. 첫 장을 붙여 주세요.', ok: '붙였습니다. 고맙습니다!',
      empty: '내용을 적어 주세요.', long: '조금만 줄여 주세요.', link: '링크는 붙일 수 없습니다.', slow: '잠시 쉬었다가 10분쯤 뒤에 다시 붙여 주세요.', net: '붙이지 못했습니다. 잠시 뒤 다시 해 주세요.', load: '쪽지를 불러오지 못했습니다. 잠시 뒤 새로 고쳐 주세요.' },
    en: { body: 'Write here', name: 'Name (optional)', anon: 'Anonymous', color: 'Color', go: 'Stick it', more: 'Show more', none: 'No notes yet. Be the first to stick one.', ok: 'Stuck. Thank you!',
      empty: 'Please write something first.', long: 'Please make it a little shorter.', link: 'Links can\'t be posted.', slow: 'Take a short break and try again in about 10 minutes.', net: 'Could not stick it. Please try again shortly.', load: 'Could not load the notes. Please refresh in a moment.' },
    zh: { body: '写在这里', name: '名字（可不填）', anon: '匿名', color: '颜色', go: '贴上去', more: '查看更多', none: '还没有便利贴，来贴第一张吧。', ok: '贴好了，谢谢！',
      empty: '请先写点内容。', long: '请再写短一点。', link: '不能贴链接。', slow: '先休息一下，大约10分钟后再来贴。', net: '没贴上，请稍后再试。', load: '便利贴加载失败，请稍后刷新。' }
  };
  var wall = document.getElementById('wall');
  if (!wall) return;
  var notes = [], more = false, state = null, msgKey = null, bad = false, color = 0;

  function lang() { return { en: 'en', 'zh-Hans': 'zh' }[document.documentElement.lang] || 'ko'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function call(path, body) {
    return fetch(API + path, { method: body ? 'POST' : 'GET', headers: body ? { apikey: KEY, 'Content-Type': 'application/json' } : { apikey: KEY }, body: body ? JSON.stringify(body) : undefined }).then(function (r) {
      return r.json().then(function (d) { if (!r.ok) throw (d && d.message) || 'net'; return d; });
    });
  }

  // ---- 빈 포스트잇: 벽의 첫 장 ----
  var pad = el('li', 'note pad c0'), form = el('form'), body = el('textarea'), name = el('input'), tools = el('div', 'pad-tools'), dots = el('div', 'dots'), left = el('span', 'left'), go = el('button', 'stick'), msg = el('p', 'note-msg');
  body.maxLength = MAX; body.rows = 5; body.required = true; name.type = 'text'; name.maxLength = 20; name.autocomplete = 'off'; msg.setAttribute('role', 'status'); dots.setAttribute('role', 'group');
  [0, 1, 2, 3].forEach(function (c) {
    var b = el('button', 'dot c' + c); b.type = 'button'; dots.appendChild(b);
    b.addEventListener('click', function () { color = c; paint(); });
  });
  tools.appendChild(dots); tools.appendChild(left); tools.appendChild(go);
  [body, name, tools, msg].forEach(function (x) { form.appendChild(x); }); pad.appendChild(form);
  function paint() { pad.className = 'note pad c' + color; [].forEach.call(dots.children, function (b, i) { b.setAttribute('aria-pressed', String(i === color)); }); }
  function count() { left.textContent = body.value.length + '/' + MAX; }
  function say(k, b) { msgKey = k; bad = !!b; msg.textContent = k ? UI[lang()][k] : ''; }
  body.addEventListener('input', function () { count(); if (msgKey) say(null); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!body.value.trim()) return say('empty', true);
    go.disabled = true; say(null);
    call('rpc/add_note', { body: body.value, name: name.value, color: color }).then(function (d) {
      notes.unshift(d[0]); body.value = ''; count(); go.disabled = false; draw(d[0].id); say('ok');
    }, function (er) { go.disabled = false; say(['empty', 'long', 'link', 'slow'].indexOf(er) >= 0 ? er : 'net', true); });
  });

  // ---- 벽 ----
  var info = el('p', 'wall-info'), btn = el('button', 'btn btn-sm'); btn.type = 'button'; wall.after(info, btn);
  btn.addEventListener('click', load);
  function note(n, fresh) {
    var li = el('li', 'note c' + n.color + (fresh ? ' fresh' : '')), foot = el('p', 'by'), t = el('time', '', new Date(n.created_at).toLocaleDateString(document.documentElement.lang, { month: 'short', day: 'numeric' }));
    li.style.setProperty('--r', ((n.id * 37) % 7 - 3) * 0.6 + 'deg');   // 쪽지마다 조금씩 다르게 기운다
    t.dateTime = n.created_at; foot.appendChild(el('span', '', n.name || UI[lang()].anon)); foot.appendChild(t);
    li.appendChild(el('p', 'say', n.body)); li.appendChild(foot);
    return li;
  }
  function draw(freshId) {
    while (pad.nextSibling) pad.nextSibling.remove();
    notes.forEach(function (n) { wall.appendChild(note(n, n.id === freshId)); });
    words();
  }
  function words() {
    var u = UI[lang()];
    body.placeholder = u.body; body.setAttribute('aria-label', u.body); name.placeholder = u.name; name.setAttribute('aria-label', u.name); go.textContent = u.go; dots.setAttribute('aria-label', u.color);
    [].forEach.call(dots.children, function (b, i) { b.setAttribute('aria-label', u.color + ' ' + (i + 1)); });
    info.textContent = state === 'fail' ? u.load : state === 'ok' && !notes.length ? u.none : ''; btn.textContent = u.more; btn.hidden = !more; say(msgKey, bad);
  }
  function load() {
    btn.disabled = true;
    var last = notes.length ? '&id=lt.' + notes[notes.length - 1].id : '';
    call('feedback_notes?select=id,created_at,name,body,color&order=id.desc&limit=' + (PAGE + 1) + last).then(function (d) {
      var have = {}; notes.forEach(function (n) { have[n.id] = 1; });
      more = d.length > PAGE; notes = notes.concat(d.slice(0, PAGE).filter(function (n) { return !have[n.id]; })); state = 'ok'; btn.disabled = false; draw();
    }, function () { state = 'fail'; btn.disabled = false; words(); });
  }

  wall.textContent = ''; wall.appendChild(pad); paint(); count(); words(); load();
  new MutationObserver(function () { draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
