"""D-30 뒤 슬라이드쇼에 쓰는 게임 화면을 새로 캡처한다 (새 그림 없음, 게임 화면 그대로 1280x720).

자동 플레이(?bot=1&seed=7)로 한 판을 빨리 돌리면서, SHOTS 에 적은 순간에 화면을 찍는다.
게임을 바꾸면 순간이 어긋날 수 있다: 찍힌 그림을 보고 번호(0.55초 단위)를 고친다.

실행: 최신 게임 저장소 맨 위에서 http 서버를 띄운 뒤 (python -m http.server 8805)
      python promo_site/tools_capture_shots.py http://localhost:8805
"""
import os, sys
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8805').rstrip('/') + '/demo_api/index.html'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
SHOTS = {18: 'game_10F', 55: 'game_28F', 63: 'game_32F', 95: 'game_47F', 135: 'game_65F', 167: 'game_79F'}

# 게임 시계를 손으로 돌린다 (실제 시간과 상관없이 늘 같은 판)
CLOCK = """const q0 = []; let v = 0, q = q0; performance.now = () => v; window.requestAnimationFrame = f => { q.push(f); return 1; };
window.__adv = ms => { for (let i = 0; i < Math.round(ms / 50); i++) { v += 50; const c = q; q = []; c.forEach(f => f(v)); } };"""

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    pg.add_init_script(CLOCK)
    pg.goto(BASE + '?bot=1&mute=1&nointro=1&seed=7')
    pg.wait_for_load_state('networkidle')
    while not pg.evaluate('__stairs.ready'):
        pg.evaluate('__adv(100)')
        pg.wait_for_timeout(30)
    while pg.evaluate('__stairs.screen') != 'play':
        pg.keyboard.press('Enter')
        pg.evaluate('__adv(600)')
    for i in range(max(SHOTS) + 1):
        pg.evaluate('__adv(550)')
        if i in SHOTS:
            pg.screenshot(path=os.path.join(OUT, SHOTS[i] + '.png'))
            print(SHOTS[i], pg.evaluate('__stairs.floor'), 'F')
    b.close()
