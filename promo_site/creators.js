/* 승급의 계단 홍보 사이트 — 만든 사람들 카드와 고치기.
 * 글은 /api/creators 에서 읽는다. 위 막대의 음악 단추를 10번 누르면 열쇠 창이 뜨고, 열쇠는 서버가 확인한다 (여기에는 비밀이 없다).
 * 언어마다 따로 쓸 수 있고, 비어 있는 언어는 한국어 → 영어 → 중국어 순으로 있는 글을 보여 준다.
 */
(function () {
  'use strict';
  var API = '/api/creators', LANGS = ['ko', 'en', 'zh'], FIELDS = ['name', 'role', 'words'], MAX = { name: 40, role: 60, words: 600 };
  var UI = {
    ko: { name: '이름', role: '맡은 일', words: '여기에 한마디가 들어갑니다.', fWords: '한마디', photo: '사진', noPhoto: '사진 지우기', save: '저장', saving: '저장하는 중…', saved: '저장했습니다. 방문자에게는 5분쯤 뒤에 보입니다.', done: '고치기 끝내기', lose: '저장하지 않은 글이 있습니다. 그래도 끝낼까요?',
      edit: '한국어 글을 고치는 중입니다. 다른 언어는 위에서 언어를 바꿔 고치세요.', keyH: '관리자 열쇠', key: '열쇠', open: '열기', cancel: '취소', e_key: '열쇠가 맞지 않습니다.', e_setup: '아직 저장소를 연결하지 않아서 저장할 수 없습니다.', e_photo: '이 사진은 쓸 수 없습니다.', e_net: '저장하지 못했습니다. 잠시 뒤 다시 해 주세요.', e_open: '열지 못했습니다. 잠시 뒤 다시 해 주세요.' },
    en: { name: 'Name', role: 'Role', words: 'Their words will go here.', fWords: 'Words', photo: 'Photo', noPhoto: 'Remove photo', save: 'Save', saving: 'Saving…', saved: 'Saved. Visitors will see it in about 5 minutes.', done: 'Finish editing', lose: 'You have unsaved changes. Finish anyway?',
      edit: 'You are editing the English text. Switch the language above to edit the others.', keyH: 'Admin key', key: 'Key', open: 'Open', cancel: 'Cancel', e_key: 'That key is not right.', e_setup: 'Storage isn\'t connected yet, so this can\'t be saved.', e_photo: 'This photo can\'t be used.', e_net: 'Could not save. Please try again shortly.', e_open: 'Could not open. Please try again shortly.' },
    zh: { name: '姓名', role: '负责内容', words: '这里会放上他们的话。', fWords: '想说的话', photo: '照片', noPhoto: '删除照片', save: '保存', saving: '正在保存…', saved: '已保存。访客大约五分钟后能看到。', done: '结束编辑', lose: '还有未保存的内容，仍要结束吗？',
      edit: '正在编辑中文内容。要编辑其他语言，请在上方切换语言。', keyH: '管理员密钥', key: '密钥', open: '打开', cancel: '取消', e_key: '密钥不正确。', e_setup: '尚未连接存储，无法保存。', e_photo: '无法使用这张照片。', e_net: '保存失败，请稍后再试。', e_open: '无法打开，请稍后再试。' }
  };
  var FACE = '<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path d="M5 1h6v1h1v5h-1v1H5V7H4V2h1zM3 10h10v1h1v5H2v-5h1z"/></svg>';
  var list = document.getElementById('creators');
  if (!list) return;
  var data = { creators: [0, 1, 2].map(function () { return { photo: null, texts: {} }; }) };
  var key = null, drafts = [{}, {}, {}], photos = [undefined, undefined, undefined], notes = [null, null, null], bar = null;

  function lang() { return { en: 'en', 'zh-Hans': 'zh' }[document.documentElement.lang] || 'ko'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pick(c, f) {   // 지금 언어의 글, 없으면 다른 언어의 글
    var order = [lang()].concat(LANGS);
    for (var i = 0; i < order.length; i++) { var t = c.texts[order[i]]; if (t && t[f]) return t[f]; }
    return '';
  }
  function photoBox(src) { var p = el('div', 'photo'); if (src) { var im = new Image(); im.alt = ''; im.src = src; p.appendChild(im); } else p.innerHTML = FACE; return p; }
  function dirty() { return drafts.some(function (d) { return Object.keys(d).length; }) || photos.some(function (p) { return p !== undefined; }); }

  function view(c) {
    var u = UI[lang()], name = pick(c, 'name'), role = pick(c, 'role'), words = pick(c, 'words');
    var li = el('li', 'creator' + (name || role || words || c.photo ? '' : ' is-empty')), none = li.className.indexOf('is-empty') > 0;
    li.appendChild(photoBox(c.photo));
    if (name || none) li.appendChild(el('h3', '', name || u.name));
    if (role || none) li.appendChild(el('p', 'role', role || u.role));
    if (words || none) li.appendChild(el('blockquote', '', words || u.words));
    return li;
  }
  function editor(c, i) {
    var l = lang(), u = UI[l], li = el('li', 'creator'), form = el('form');
    li.appendChild(photoBox(photos[i] !== undefined ? photos[i] : c.photo));
    FIELDS.forEach(function (f) {
      var lab = el('label', '', f === 'words' ? u.fWords : u[f]), inp = document.createElement(f === 'words' ? 'textarea' : 'input');
      if (f !== 'words') inp.type = 'text';
      inp.name = f; inp.maxLength = MAX[f];
      inp.value = drafts[i][l] ? drafts[i][l][f] : (c.texts[l] || {})[f] || '';
      inp.addEventListener('input', function () {
        if (!drafts[i][l]) { var t = c.texts[l] || {}; drafts[i][l] = { name: t.name || '', role: t.role || '', words: t.words || '' }; }
        drafts[i][l][f] = inp.value; say(null);
      });
      lab.appendChild(inp); form.appendChild(lab);
    });
    var pl = el('label', '', u.photo), file = el('input'); file.type = 'file'; file.accept = 'image/*'; pl.appendChild(file); form.appendChild(pl);
    file.addEventListener('change', function () { if (file.files[0]) shrink(file.files[0]).then(function (s) { photos[i] = s; notes[i] = null; draw(); }, function () { say('e_photo', true); }); });
    var btns = el('div', 'form-btns'), save = el('button', 'btn btn-red btn-sm', u.save); save.type = 'submit'; btns.appendChild(save);
    if (photos[i] !== undefined ? photos[i] : c.photo) { var rm = el('button', 'btn btn-sm', u.noPhoto); rm.type = 'button'; rm.addEventListener('click', function () { photos[i] = null; notes[i] = null; draw(); }); btns.appendChild(rm); }
    var msg = el('p', 'msg'); msg.setAttribute('role', 'status'); form.appendChild(btns); form.appendChild(msg);
    function say(k, bad) { notes[i] = k ? [k, bad] : null; msg.textContent = k ? UI[lang()][k] : ''; msg.className = 'msg' + (k ? bad ? ' bad' : ' good' : ''); }
    if (notes[i]) say(notes[i][0], notes[i][1]);
    form.addEventListener('submit', function (e) {
      e.preventDefault(); save.disabled = true; say('saving');
      var body = { key: key, index: i, texts: drafts[i] }; if (photos[i] !== undefined) body.photo = photos[i];
      post(body).then(function (d) { data = d; drafts[i] = {}; photos[i] = undefined; notes[i] = ['saved', false]; draw(); }, function (er) { save.disabled = false; say(UI.ko['e_' + er] ? 'e_' + er : 'e_net', true); });
    });
    li.appendChild(form);
    return li;
  }
  function draw() {
    list.textContent = '';
    data.creators.forEach(function (c, i) { list.appendChild(key ? editor(c, i) : view(c)); });
    if (bar) { bar.remove(); bar = null; }
    if (key) {
      var u = UI[lang()], done = el('button', 'btn btn-sm', u.done); bar = el('div', 'admin-bar'); bar.appendChild(el('p', '', u.edit)); bar.appendChild(done);
      done.addEventListener('click', function () { if (dirty() && !confirm(UI[lang()].lose)) return; key = null; drafts = [{}, {}, {}]; photos = [undefined, undefined, undefined]; notes = [null, null, null]; draw(); });
      list.parentNode.insertBefore(bar, list);
    }
  }
  function post(body) {
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok || !d.creators) throw d.error || 'net'; return d; });
    }, function () { throw 'net'; });
  }
  function shrink(f) {   // 올리기 전에 320px 정사각으로 줄인다 (사진에 든 위치 정보 같은 것도 이때 빠진다)
    return new Promise(function (ok, no) {
      var im = new Image(), url = URL.createObjectURL(f);
      im.onload = function () {
        var n = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'); c.width = c.height = 320;
        c.getContext('2d').drawImage(im, (im.naturalWidth - n) / 2, (im.naturalHeight - n) / 2, n, n, 0, 0, 320, 320); URL.revokeObjectURL(url);
        for (var q = 0.85; q > 0.3; q -= 0.15) { var s = c.toDataURL('image/jpeg', q); if (s.length < 190000) return ok(s); }
        no();
      };
      im.onerror = function () { URL.revokeObjectURL(url); no(); };
      im.src = url;
    });
  }
  window.StairsAdmin = function () {
    if (key || document.querySelector('dialog.key')) return;
    var u = UI[lang()], d = el('dialog', 'key'), form = el('form'), lab = el('label', '', u.key), inp = el('input'), msg = el('p', 'msg'), btns = el('div', 'form-btns'), go = el('button', 'btn btn-red btn-sm', u.open), no = el('button', 'btn btn-sm', u.cancel);
    inp.type = 'text'; inp.className = 'hide-text'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('autocapitalize', 'none');   // password 칸은 한글 입력기를 막아서, 글자만 가린 보통 칸을 쓴다
    inp.required = true; no.type = 'button'; msg.setAttribute('role', 'status');
    lab.appendChild(inp); btns.appendChild(go); btns.appendChild(no); [lab, btns, msg].forEach(function (x) { form.appendChild(x); });
    d.appendChild(el('h3', '', u.keyH)); d.appendChild(form); document.body.appendChild(d);
    d.addEventListener('close', function () { d.remove(); }); no.addEventListener('click', function () { d.close(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); go.disabled = true; msg.textContent = ''; var k = inp.value;
      post({ key: k, check: true }).then(function (r) { key = k; data = r; d.close(); draw(); }, function (er) { go.disabled = false; msg.className = 'msg bad'; msg.textContent = u['e_' + er] || u.e_open; inp.select(); });
    });
    d.showModal(); inp.focus();
  };

  draw();
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  window.addEventListener('beforeunload', function (e) { if (key && dirty()) { e.preventDefault(); e.returnValue = ''; } });
  fetch(API).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { if (d && d.creators && !key) { data = d; draw(); } }).catch(function () {});   // 못 읽으면 자리표시 그대로
  if (location.hash === '#edit') { history.replaceState(null, '', location.pathname + location.search); window.StairsAdmin(); }
})();
