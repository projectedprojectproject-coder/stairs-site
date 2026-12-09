"""승급의 계단 홍보 사이트: 인트로 컷신 장면을 게임에서 그대로 캡처한다 (새 그림 없음).

게임의 QA 매개변수 ?cs=intro&cst=<초>&csfreeze=1 로 한 순간에 멈춘 화면을 찍고,
위 검은 띠(건너뛰기 안내)와 아래 자막 줄을 잘라 그림만 남긴다. 자막은 index.html 에 글로 둔다.

실행: 저장소 맨 위에서 http 서버를 띄운 뒤 (예: python -m http.server 8805)
      python promo_site/tools_capture_story.py http://localhost:8805
"""
import os, sys
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8805').rstrip('/') + '/demo_api/index.html'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
SHOTS = {   # 파일 이름: 인트로 컷신 시각(초)
    'story_1_overtime': 2.0,   # "명문대, 자격증, 인턴 세 번. 겨우 들어온 대기업."
    'story_2_notice': 7.3,     # "그런데 책상 위에 떨어진 통보 한 장."
    'story_3_rage': 10.6,      # "30일 안에 승급 못 하면… 잘린다고?!"
    'story_4_window': 16.6,    # "그리고 이 회사를… 통째로 날려 버리겠어."
}

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    for name, t in SHOTS.items():
        pg.goto('%s?cs=intro&cst=%s&csfreeze=1&mute=1&touch=0' % (BASE, t))
        pg.wait_for_timeout(1500)
        pg.keyboard.press('Shift')
        pg.wait_for_timeout(400)
        bb = pg.locator('#game').bounding_box()   # 1280x720 캔버스: 위 56px 안내 띠, 616px 아래는 자막
        pg.screenshot(path=os.path.join(OUT, name + '.png'),
                      clip={'x': bb['x'], 'y': bb['y'] + 56, 'width': 1280, 'height': 560})
        print(name)
    b.close()
