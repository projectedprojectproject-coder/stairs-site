"""체험판(demo/) 만들기: 최신 게임(demo_api/)을 복사해 40층에서 끝나는 체험판으로 잠근다.

규칙 · 수치 · 그림은 그대로. 바꾸는 것은 아래뿐이고, 게임 코드가 바뀌어 자리를 못 찾으면 멈춘다(assert).
  - 첫 입력과 함께 바로 1층부터 (인트로 · 타이틀 · 로비 없음), END 층에 오르면 판이 끝난다
  - 주소 뒤 매개변수는 lang 만 받는다 (bot · demo · cs · seed · nointro 등은 무시)
  - 무한 모드, 장애물 보기, 로비 · 타이틀로 가는 길을 막는다. 인턴십(튜토리얼)은 일시정지 창에서 연다
  - 결과 화면: 층수를 보이지 않고, '로비로' 자리에 전체 게임(itch.io). 일시정지의 '메인으로' 자리에 홈페이지로
기록(localStorage)은 전체 게임과 섞이지 않게 열쇠 이름을 따로 쓴다.

실행: 저장소 맨 위에서  python promo_site/tools_build_demo.py <최신 게임의 demo_api 폴더>
      (시험용: 세 번째 값으로 나갈 폴더와 --bot 을 주면 자동 플레이 판을 만든다)
"""
import io, os, re, shutil, sys

END = 40
FULL_GAME = 'https://stairs-of-promotion.itch.io/stairs-of-promotion'
HERE = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
SRC = args[0] if args else os.path.join(os.path.dirname(HERE), 'demo_api')
OUT = args[1] if len(args) > 1 else os.path.join(HERE, 'demo')
BOT = '--bot' in sys.argv

s = io.open(os.path.join(SRC, 'game.js'), encoding='utf-8').read()


def put(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a)
    s = s.replace(a, b)


def line(start, new):
    """start 로 시작하는 (들여쓰기 빼고) 한 줄을 통째로 바꾼다."""
    global s
    rows = s.split('\n')
    hit = [i for i, r in enumerate(rows) if r.strip().startswith(start)]
    assert len(hit) == 1, (len(hit), start)
    rows[hit[0]] = new
    s = '\n'.join(rows)


# 주소 매개변수: 언어만
put('const params = new URLSearchParams(location.search);',
    "const params = new URLSearchParams();   // 체험판: 주소 뒤 매개변수는 언어만 받는다\n"
    "(function () { const l = new URLSearchParams(location.search).get('lang'); if (l) params.set('lang', l); })();\n"
    "const TRIAL_END = %d, FULL_GAME = '%s';\n"
    "function openFull() { const w = window.open(FULL_GAME, '_blank'); if (w) w.opener = null; else location.href = FULL_GAME; }" % (END, FULL_GAME))
if BOT:
    put("const BOT = params.get('bot') === '1';", 'const BOT = true;')
put('let LANG = (function () {',
    "Object.assign(I18N.en, { '체험판': 'Demo', '모드': 'Mode', ' · 체험판 끝': ' · End of the demo', '전체 게임': 'Full game', '홈페이지로': 'Back to site' });\n"
    "Object.assign(I18N.zh, { '체험판': '试玩版', '모드': '模式', ' · 체험판 끝': ' · 试玩结束', '전체 게임': '完整版', '홈페이지로': '返回网站' });\n"
    'let LANG = (function () {')
for k in ['endless', 'floor', 'score']:
    put("'stairs_best_%s'" % k, "'stairs_demo_best_%s'" % k, 2)

# 판: 보통 모드뿐, END 층에서 끝
put('function startRun(mode) {', "function startRun(mode) {\n  mode = 'normal';   // 체험판: 보통 모드뿐")
put('    if (CONFIG.promoteFloors.indexOf(nf) >= 0) promote(nf);',
    "    if (CONFIG.promoteFloors.indexOf(nf) >= 0) promote(nf);\n"
    "    if (nf >= TRIAL_END && !r.ended) { sfx('sfx_promote'); log('trial end ' + nf + 'F'); endRun('promote', 'trial'); }   // 체험판: 여기까지")
# 타이틀 · 로비 · 장애물 보기로 가는 길
line('function toTitle()', 'function toTitle() { settingsOpen = false; helpOpen = false; startNormal(); }   // 체험판: 타이틀이 없다. 새 판으로')
put("  if (!cs) { screen = 'title'; return; }", '  if (!cs) { startNormal(); return; }')
put('function openDemo(id) {', 'function openDemo(id) {\n  return;   // 체험판: 장애물 보기 없음')
put("if (helpOpen) return [btn('demo', '장애물 보기', 60, 150, 96, 14, function () { openDemo('climb'); }), btn('close', '닫기', 164, 150, 96, 14, closeHelp)];",
    "if (helpOpen) return [btn('close', '닫기', 112, 150, 96, 14, closeHelp)];")
line("btn('demo', '보기', 170, 114", '')
line("btn('main', '메인으로'", "        btn('main', '홈페이지로', 100, 120, 120, 14, function () { location.href = '../?lang=' + LANG; }),")
line("btn('lobby', '로비로'", "        btn('full', '전체 게임', 195, 155, 62, 16, openFull, 8),")
put("if (screen === 'lobby') { toTitle(); return; }", '')
put("if (screen === 'result') { screen = 'lobby'; focus = 0; return; }", "if (screen === 'result') return;")
put("Object.assign(btn('start', '시작하기', 122, 98, 76, 18, function () { screen = 'lobby'; focus = 0; }, 10), { tone: 'red' }),",
    "Object.assign(btn('start', '시작하기', 122, 98, 76, 18, function () { startNormal(); }, 10), { tone: 'red' }),")
line("btn('endless', '무한 모드'", '')
line("btn('intern', '인턴십'", '')
# 인턴십(튜토리얼): 로비가 없으니 일시정지 창에서 연다. 인턴십 중에는 '업무 시작'으로 새 판, 다 마치면 '로비로' 대신 '업무 시작'
put("].concat(run && run.intern ? [btn('skip', '과제 건너뛰기', 100, 138, 120, 14, internSkip)] : [], [",
    "].concat(run && run.intern ? [btn('skip', '과제 건너뛰기', 100, 138, 120, 14, internSkip), btn('work', '업무 시작', 100, 156, 120, 14, function () { startNormal(); })]"
    " : [btn('intern', '인턴십', 100, 138, 120, 14, startIntern)], [")
put("const ph = run.intern ? 118 : 100;", "const ph = run.intern ? 136 : 118;   // 체험판: 인턴십 · 업무 시작 버튼 자리")
put("return btn('icard', '로비로', 110, 134, 100, 16, function () { run = null; screen = 'lobby'; focus = 0; }, 8);",
    "return btn('icard', '업무 시작', 110, 134, 100, 16, function () { startNormal(); }, 8);")
# 첫 입력: 소리를 켜고 컷신 없이 바로 시작
put("if (cs && cs.gate) { cs.gate = false; return; }", "if (cs && cs.gate) { cs.gate = false; cs.instant = true; return; }", 2)
put("  if (!assetsReady || cs.freeze || cs.gate) return;", "  if (!assetsReady || cs.freeze || cs.gate) return;\n  if (cs.instant) { skipCutscene(); return; }   // 체험판: 그림이 다 온 뒤 바로 1층\n ")
i = s.index("if (params.has('cs')) {"); j = s.index('publish();\nrequestAnimationFrame(frame);\n})();')
s = s[:i] + "startNormal();\nif (!Snd.muted && !BOT) cs.gate = true; else cs.instant = true;   // 체험판: 첫 입력과 함께 바로 1층부터\n" + s[j:]
# 결과 화면 · 공유 그림: 층수를 보이지 않는다
put("['도달 층수', r.floor + 'F']", "['모드', '체험판']", 2)
put("' · ' + r.floor + T('층 도달 (PoC 종료)')", "T(' · 체험판 끝')")
put("' · ' + result.floor + T('층 승급')", "T(' · 체험판 끝')")
line("txt('장애물', 62, 117", '')   # 설정 창의 '장애물 (보기)' 줄

h = io.open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
for a, b in [('<link rel="manifest" href="manifest.webmanifest">\n', ''),
             (re.search(r'<title>.*?</title>', h).group(0),
              '<title>승급의 계단 — 체험판</title>\n'
              '<meta name="description" content="승급의 계단 체험판. 설치 없이 바로 1층부터.">\n'
              '<meta property="og:title" content="승급의 계단 · Stairs of Promotion — Demo">\n'
              '<meta property="og:description" content="구조조정까지 D-30. 계단을 오르고, 날아오는 업무를 막아라.">\n'
              '<meta property="og:image" content="https://idontwanttoclockin.vercel.app/assets/story_2_notice.png">\n'
              '<meta name="twitter:card" content="summary_large_image">')]:
    assert h.count(a) == 1, a
    h = h.replace(a, b)

if os.path.isdir(OUT):
    shutil.rmtree(OUT)
shutil.copytree(os.path.join(SRC, 'assets'), os.path.join(OUT, 'assets'))
shutil.copyfile(os.path.join(SRC, 'icon-192.png'), os.path.join(OUT, 'icon-192.png'))
io.open(os.path.join(OUT, 'game.js'), 'w', encoding='utf-8', newline='\n').write(s)
io.open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8', newline='\n').write(h)
print('체험판:', OUT)
