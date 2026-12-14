/* 승급의 계단 홍보 사이트 — D-30 화면 뒤의 게임 화면 슬라이드쇼와, 주인공 위의 게임 오버 한마디 */
(function () {
  'use strict';
  var SLIDE_MS = 30000, QUOTE_MS = 10000;

  // ---- 게임 화면(tools_capture_shots.py): 30초마다 다음 장으로 디졸브 (흐리기와 빠르기는 style.css 의 .slides) ----
  var SHOTS = ['game_10F', 'game_28F', 'game_65F', 'game_47F', 'game_32F', 'game_79F'];
  var box = document.getElementById('slides');
  function slide(i) {
    var img = new Image();
    img.alt = '';
    img.onload = function () {
      var old = box.lastElementChild;
      box.appendChild(img);
      img.getBoundingClientRect();   // 처음 상태(투명)를 그린 뒤 켜야 디졸브가 된다
      img.className = 'show';
      if (old) { old.className = ''; setTimeout(function () { old.remove(); }, 4000); }
    };
    img.src = 'assets/' + SHOTS[i % SHOTS.length] + '.png';
    setTimeout(function () { slide(i + 1); }, SLIDE_MS);
  }
  if (box) slide(0);

  // ---- 한마디: 한국어는 게임(demo_api/game.js 의 TAUNTS) 그대로, 영어 · 중국어는 그 번역. 10초마다 바뀐다. *별표* 사이만 빨간 글씨 (조금씩 떨린다) ----
  var QUOTES = [
    { ko: '이 정도면 인사팀도 할 말이 없겠네요', en: 'At this point, even HR has nothing to say.', zh: '这样一来，连人事部都无话可说了。' },
    { ko: '다음 분기에는 좀 더 기대해 볼게요', en: 'We\'ll expect a little more next quarter.', zh: '下个季度再对你多期待一点吧。' },
    { ko: '괜찮아요, 다들 처음엔 그래요. 대부분은요', en: 'It\'s fine, everyone\'s like that at first. Most of them.', zh: '没关系，大家一开始都这样。大部分人吧。' },
    { ko: '수고하셨어요. 짐은 박스에 담아 두시면 돼요', en: 'Thanks for your hard work. You can put your things in the box.', zh: '辛苦了。东西装进箱子里就行。' },
    { ko: '아, 거기까지 하시는구나', en: 'Oh. So that\'s as far as you go.', zh: '哦，原来你就到这儿了。' },
    { ko: '경쟁 사원은 오늘 야근 안 한대요', en: 'Your rival isn\'t working late tonight, I hear.', zh: '听说你的竞争对手今天不加班。' },
    { ko: '사원증은 1층 안내데스크에 반납해 주세요', en: 'Please return your ID badge to the front desk on the 1st floor.', zh: '工牌请交还到一楼前台。' },
    { ko: '열정은 잘 봤어요. 결과는, 네', en: 'We saw the passion. As for the results… yes.', zh: '热情我们看到了。至于结果嘛……嗯。' },
    { ko: '회사는 기다려 주지 않아요. 저도 그렇고요', en: 'The company doesn\'t wait for you. Neither do I.', zh: '公司不会等你。我也一样。' },
    { ko: '다시 하시게요? 의지 하나는 인정할게요', en: 'Going again? I\'ll give you credit for willpower.', zh: '还要再来？毅力这点我承认。' },
    { ko: '눈은 얼굴에 *면피가 모자라서* 뚫었나요?', en: 'Are those eyes, or did your face just *run out of skin*?', zh: '你那双眼睛，是*脸皮不够用*才开的洞吗？' },
    { ko: '*머리에 든 게 없으니* 모니터에 맞아도 상관이 없나보네요', en: '*Nothing in that head*, so I guess a monitor to it does no harm.', zh: '*脑袋里空空的*，被显示器砸了也无所谓吧。' },
    { ko: '모처럼 *해고*되셨으니 잔디나 밟으면서 노세요', en: 'You\'re finally *fired*. Go out and touch some grass.', zh: '难得*被开除*了，出去踩踩草地玩吧。' },
    { ko: '심하네요... *한심하다고요*', en: 'That\'s bad... I mean *pathetic*.', zh: '真够呛……我是说，*真够窝囊的*。' },
    { ko: '일은 하시면서 노시는거죠?', en: 'You do work in between the slacking, right?', zh: '你摸鱼的时候，也顺便上班的吧？' },
    { ko: '당신이 주식했으면 진작에 *추락했겠어요*', en: 'If you were a stock, you\'d have *crashed* long ago.', zh: '你要是去炒股，早就*跌到底了*。' },
    { ko: '커피는 받아먹으라고 날라오는거지, 받아 쳐 드시면 예의가 아니죠', en: 'The coffee flies over for you to drink. Swatting it away is just rude.', zh: '咖啡飞过来是让你喝的，一把打掉可就没礼貌了。' },
    { ko: '파쇄기가 필요하면 당신을 불러야겠어요, 하지만 파쇄기가 *당신보다 효율적이네요*', en: 'If we need a shredder, we\'ll call you. Though *the shredder is more efficient*.', zh: '需要碎纸机的话就叫你吧，不过*碎纸机比你有效率*。' },
    { ko: '힘들어요? *어쩌라고요*', en: 'Tired? And *what am I supposed to do about it?*', zh: '累吗？*那又怎样？*' },
    { ko: '우물바닥에 기면서 하늘을 나는 꿈을 꾼다고요?', en: 'Crawling at the bottom of a well, dreaming of flying?', zh: '在井底爬着，还做着飞上天的梦？' },
    { ko: '당신같은 사람은 평범해요. *차고 넘치죠.*', en: 'People like you are ordinary. *We have plenty to spare.*', zh: '你这样的人很普通，*到处都是*。' },
    { ko: '저희는 인재를 원한거지 *인간 재앙*을 원하는게 아니라고요', en: 'We wanted human resources, not a *human disaster*.', zh: '我们要的是人才，不是*人祸*。' },
    // 게임에 없는, 사이트에만 넣은 한마디 (색은 말한 사람마다: 회색, 노랑, 파랑)
    { ko: '출근하기 싫지만 어쩌겠어요? 쩐을 벌어야죠.', en: 'I don\'t want to go to work either, but what can you do? Gotta make that money.', zh: '我也不想上班，可有什么办法？钱总得挣啊。', gray: true },
    { ko: '올라간다!.... 내려간다.', en: 'Going up!.... Going down.', zh: '上去了！.... 下来了。', gray: true },
    { ko: '출근은 누구보다 칼같은데, 결과물은 누구보다 난해하시네요', en: 'Nobody clocks in more punctually than you. Nobody\'s work is harder to make sense of, either.', zh: '上班比谁都准时，交出来的东西却比谁都难懂呢。', yellow: true },
    { ko: '싫으면 그만둬. 아, 구조조정이 먼저 그만두게 해 주겠지만.', en: 'If you hate it, quit. Oh, but the layoffs will take care of that for you first.', zh: '不想干就辞职啊。哦，不过裁员会先替你办好的。', blue: true }
  ];
  var el = document.getElementById('quote'), order = [], now = null;
  function next() {   // 섞어서 한 바퀴 다 돈 뒤 다시 섞는다. 같은 말이 이어 나오지 않게
    if (!order.length) {
      order = QUOTES.slice();
      for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
      if (order[order.length - 1] === now) order.unshift(order.pop());
    }
    now = order.pop();
  }
  function draw() {
    var l = { en: 'en', 'zh-Hans': 'zh' }[document.documentElement.lang] || 'ko';
    el.textContent = '';
    var line = el.appendChild(document.createElement('span'));
    now[l].split('*').forEach(function (part, i) { line.appendChild(document.createElement(i % 2 ? 'em' : 'span')).textContent = part; });
    el.classList.toggle('gray', !!now.gray); el.classList.toggle('yellow', !!now.yellow); el.classList.toggle('blue', !!now.blue);
  }
  if (el) {
    next(); draw();
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    setInterval(function () {
      el.classList.add('out');
      setTimeout(function () { next(); draw(); el.classList.remove('out'); }, 400);
    }, QUOTE_MS);
  }
})();
