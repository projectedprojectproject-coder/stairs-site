/* 승급의 계단 홍보 사이트 — 만든 사람들 카드와 고치기.
 * 글은 /api/creators 에서 읽는다. 위 막대의 음악 단추를 10번 누르면 열쇠 창이 뜨고, 열쇠는 서버가 확인한다 (여기에는 비밀이 없다).
 * 언어마다 따로 쓸 수 있고, 비어 있는 언어는 한국어 → 영어 → 중국어 순으로 있는 글을 보여 준다.
 */
(function () {
  'use strict';
  var API = '/api/creators', LANGS = ['ko', 'en', 'zh'], FIELDS = ['name', 'role', 'words'], MAX = { name: 40, role: 60, words: 1200 };
  var UI = {
    ko: { name: '이름', role: '맡은 일', words: '여기에 한마디가 들어갑니다.', fWords: '한마디', photo: '사진', noPhoto: '사진 지우기', save: '저장', saving: '저장하는 중…', saved: '저장했습니다. 방문자에게는 5분쯤 뒤에 보입니다.', done: '고치기 끝내기', lose: '저장하지 않은 글이 있습니다. 그래도 끝낼까요?',
      edit: '한국어 글을 고치는 중입니다. 다른 언어는 위에서 언어를 바꿔 고치세요.', keyH: '관리자 열쇠', key: '열쇠', open: '열기', cancel: '취소', e_key: '열쇠가 맞지 않습니다.', e_setup: '아직 저장소를 연결하지 않아서 저장할 수 없습니다.', e_photo: '이 사진은 쓸 수 없습니다.', e_net: '저장하지 못했습니다. 잠시 뒤 다시 해 주세요.', e_open: '열지 못했습니다. 잠시 뒤 다시 해 주세요.' },
    en: { name: 'Name', role: 'Role', words: 'Their words will go here.', fWords: 'Words', photo: 'Photo', noPhoto: 'Remove photo', save: 'Save', saving: 'Saving…', saved: 'Saved. Visitors will see it in about 5 minutes.', done: 'Finish editing', lose: 'You have unsaved changes. Finish anyway?',
      edit: 'You are editing the English text. Switch the language above to edit the others.', keyH: 'Admin key', key: 'Key', open: 'Open', cancel: 'Cancel', e_key: 'That key is not right.', e_setup: 'Storage isn\'t connected yet, so this can\'t be saved.', e_photo: 'This photo can\'t be used.', e_net: 'Could not save. Please try again shortly.', e_open: 'Could not open. Please try again shortly.' },
    zh: { name: '姓名', role: '负责内容', words: '这里会放上他们的话。', fWords: '想说的话', photo: '照片', noPhoto: '删除照片', save: '保存', saving: '正在保存…', saved: '已保存。访客大约五分钟后能看到。', done: '结束编辑', lose: '还有未保存的内容，仍要结束吗？',
      edit: '正在编辑中文内容。要编辑其他语言，请在上方切换语言。', keyH: '管理员密钥', key: '密钥', open: '打开', cancel: '取消', e_key: '密钥不正确。', e_setup: '尚未连接存储，无法保存。', e_photo: '无法使用这张照片。', e_net: '保存失败，请稍后再试。', e_open: '无法打开，请稍后再试。' }
  };
  // 만든 사람이 한 언어로만 쓴 글의 번역. 원문(from)이 똑같을 때만 쓰므로, 원문을 고치면 옛 번역은 나오지 않는다. 직접 써 넣은 글이 늘 먼저다
  var TR = [
    {"from": ["메카닉"], "en": "Mechanics", "zh": "游戏机制"},
    {"from": ["美术设计"], "ko": "아트 디자인", "en": "Art Design"},
    {"from": ["시스템 디자인"], "en": "System Design", "zh": "系统设计"},
    {"from": ["\"게임 코드를 사람이 한 줄씩 짜지 않고, AI에게 역할을 나눠 맡겼습니다.\n\n먼저 '개발자' AI가 기획서와 규칙(하트 3개, 30일, 패링 타이밍 등)을 읽고 게임 코드를 만듭니다.\n그다음 '검사' AI가 그 게임을 브라우저에서 직접 실행해 봅니다. 타이틀이 뜨는지, 계단을 오르는지, 100층까지 갈 수 있는지 확인하고, 문제가 있으면 개발자 AI에게 돌려보내 다시 고치게 합니다.\n마지막으로 '정리' AI가 지저분해진 코드를 깔끔하게 다듬고, 다듬기 전과 후의 게임을 똑같이 플레이시켜 하나라도 달라지면 버립니다.\n\n저는 이 AI들이 무엇을 읽고, 무엇을 검사하고, 언제 다시 하게 할지 그 규칙을 정했습니다.\n코드는 AI가 쓰고, 기준은 사람이 정한다. 그게 우리 팀의 방식이었습니다.\""], "en": "\"Instead of people writing the game code line by line, we split the job into roles and gave them to AI.\n\nFirst, the 'developer' AI reads the design document and the rules (3 hearts, 30 days, parry timing and so on) and writes the game code.\nNext, the 'inspector' AI runs that game in a real browser. It checks that the title appears, that you can climb the stairs, and that floor 100 can be reached. If something is wrong, it sends the game back to the developer AI to be fixed.\nLast, the 'cleanup' AI tidies up the messy code. The game is then played the same way before and after the cleanup, and if even one thing differs, the cleanup is thrown away.\n\nI set the rules: what these AIs read, what they check, and when they have to try again.\nAI writes the code; people set the standard. That was how our team worked.\"", "zh": "“游戏代码不是由人一行一行写的，而是把不同的角色分给 AI 来完成。\n\n首先，‘开发’AI 阅读策划书和规则（3 颗心、30 天、格挡时机等），写出游戏代码。\n接着，‘检查’AI 在浏览器里亲自运行这个游戏，确认标题是否出现、能不能爬楼梯、能不能到达 100 层。发现问题就退回给开发 AI 重新修改。\n最后，‘整理’AI 把变乱的代码收拾干净，再用同样的操作把整理前后的游戏各玩一遍，只要有一处不同就作废。\n\n这些 AI 该读什么、检查什么、什么时候重做，规则由我来定。\n代码由 AI 来写，标准由人来定。这就是我们团队的做法。”"},
    {"from": ["AI 一分钟能画一百张图。\n问题是，其中九十九张都只是“差不多”。\n\n这家公司长什么样，是我决定的：\n像素风格、角色的表情、每一层办公室的样子、按钮和图标的位置。\nAI 负责画，我学着老板说“不好，重来”。\n一张主角立绘，往往要重画几十次才能上岗。\n\n参考了《无限的阶梯》，把公司做成一栋压抑的建筑。\n\n16 位像素、五种颜色、没有表情的人，\n明明在往上爬，却像在重复同一天。\n\n好笑，但有点苦。\n这就是我觉得上班的真实模样。"], "ko": "AI는 1분에 그림을 백 장도 그립니다.\n문제는 그중 아흔아홉 장이 '그럭저럭'이라는 거죠.\n\n이 회사가 어떻게 생겼는지는 제가 정했습니다.\n픽셀 스타일, 캐릭터의 표정, 층마다 보이는 사무실, 버튼과 아이콘의 위치까지요.\n그리는 건 AI가 하고, 저는 사장님 흉내를 내며 \"별로네요, 다시 하세요\"라고 했습니다.\n주인공 그림 한 장도 수십 번은 다시 그려야 겨우 출근할 수 있었습니다.\n\n<무한의 계단>을 참고해 회사를 숨 막히는 건물 한 채로 만들었습니다.\n\n16비트 픽셀, 다섯 가지 색, 표정 없는 사람들.\n분명 위로 올라가는데 똑같은 하루를 되풀이하는 것 같습니다.\n\n웃기지만 조금 씁쓸합니다.\n제가 생각하는 출근의 진짜 모습입니다.", "en": "AI can draw a hundred pictures in a minute.\nThe trouble is, ninety-nine of them are only \"close enough\".\n\nWhat this company looks like was my decision:\nthe pixel style, the characters' expressions, the office on every floor, where the buttons and icons go.\nAI does the drawing. I learned to talk like a boss and say, \"Not good. Do it again.\"\nA single picture of the main character often had to be redrawn dozens of times before it could report for work.\n\nTaking Infinite Stairs as a reference, I turned the company into one oppressive building.\n\n16-bit pixels, five colors, people with no expressions.\nThey are clearly climbing up, yet they seem to be repeating the same day.\n\nIt's funny, but a little bitter.\nTo me, that is what going to work really looks like."},
    {"from": ["\"시스템 내에서 AI만 믿고 진행하는 것은 해고 당하기 딱 좋은 발상이죠.\n\n더 나아질 수 있는 가능성을 보기에 계속 다시 시키는 통제자가 필요했습니다. 그래서 각 시스템 설계의 끝에는 인간을 넣어 검수하도록 만들었습니다.\n\n그 인간이 누구냐고요? 저예요.\"", "\"시스템 내에서 AI만 믿고 진행하는 것은 해고 당하기 딱 좋은 발상이죠.\n\n더 나아질 수 있는 가능성을 보기에 계속 다시 시키는 통제자가 필요헸습니다. 그래서 각 시스템 설계의 끝에는 인간을 넣어 검수하도록 만들었습니다.\n\n그 인간이 누구냐고요? 저예요.\""], "en": "\"Trusting AI alone to run a system is a perfect way to get yourself fired.\n\nIt needed a controller: someone who sees that it could be better and keeps sending it back. So I put a human at the end of every system design to check the work.\n\nWho is that human, you ask? Me.\"", "zh": "“在系统里只相信 AI、一路做下去，这种想法最容易被炒鱿鱼。\n\n需要有一个掌控者，看得出还能做得更好，所以不断要求重做。因此，我在每个系统设计的最后都安排了一个人来验收。\n\n您问那个人是谁？就是我。”"}
  ];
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
  function translate(d) {   // 비어 있는 언어 칸을 번역으로 채운다 (이름은 그대로 둔다)
    d.creators.forEach(function (c) {
      if (c.texts.ko && c.texts.ko.words) c.texts.ko.words = c.texts.ko.words.replace('필요헸습니다', '필요했습니다');   // 저장된 글의 오타
      ['role', 'words'].forEach(function (f) {
        var src = LANGS.map(function (l) { return (c.texts[l] || {})[f]; }).filter(Boolean);
        TR.forEach(function (t) {
          if (!src.some(function (s) { return t.from.indexOf(s) >= 0; })) return;
          LANGS.forEach(function (l) { if (!t[l]) return; var x = c.texts[l] = c.texts[l] || { name: '', role: '', words: '' }; if (!x[f]) x[f] = t[l]; });
        });
      });
    });
    return d;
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
      return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok || !d.creators) throw d.error || 'net'; return translate(d); });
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
  fetch(API).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { if (d && d.creators && !key) { data = translate(d); draw(); } }).catch(function () {});   // 못 읽으면 자리표시 그대로
  if (location.hash === '#edit') { history.replaceState(null, '', location.pathname + location.search); window.StairsAdmin(); }
})();
