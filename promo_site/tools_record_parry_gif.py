"""승급의 계단 홍보 사이트: 막기(패링) 시연 GIF를 게임에서 그대로 녹화한다 (새 그림 없음).

게임의 '장애물 보기' 장면(?demo=<id>)은 실제 규칙으로 돌고 맞는 키를 맞는 순간에 스스로 누른다.
그 캔버스를 일정한 간격으로 찍어(toDataURL) GIF로 잇는다. 위쪽 안내 띠(장면 이름·번호)는 잘라 낸다.

실행: 저장소 맨 위에서 http 서버를 띄운 뒤 (예: python -m http.server 8805)
      python promo_site/tools_record_parry_gif.py http://localhost:8805
"""
import base64, io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8805').rstrip('/') + '/demo_api/index.html'
SCENE = sys.argv[2] if len(sys.argv) > 2 else 'clipboard'
SECONDS = float(sys.argv[3]) if len(sys.argv) > 3 else 4.0
FRAME_MS = 33                      # 약 30fps (실제 간격은 찍힌 시각으로)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets', 'parry_demo.gif')
BOX = tuple(int(v) for v in os.environ.get('PARRY_BOX', '64,38,256,146').split(','))   # 논리 좌표: 위 안내 띠(0~36)와 아래 버튼은 뺀다
ZOOM = 3
T_FROM = float(os.environ.get('PARRY_FROM', '0'))   # 녹화 중 쓸 구간(초): 다음 장면으로 넘어가기 전까지
T_TO = float(os.environ.get('PARRY_TO', '99'))

JS = """async ([ms, total]) => {
  const c = document.getElementById('game'); const out = [];
  const t0 = performance.now();
  while (performance.now() - t0 < total) {
    out.push([performance.now() - t0, c.toDataURL('image/png')]);
    await new Promise(r => setTimeout(r, ms));
  }
  return out;
}"""

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 640, 'height': 360})
    pg.goto('%s?demo=%s&mute=1&touch=0&nointro=1' % (BASE, SCENE), wait_until='load')
    urls = pg.evaluate(JS, [FRAME_MS, SECONDS * 1000])   # 장면은 페이지를 열 때 시작한다
    b.close()

frames, times = [], []
for t, u in urls:
    if t < T_FROM * 1000 or t > T_TO * 1000:
        continue
    im = Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert('RGB')
    k = im.size[0] / 320                                   # 논리 해상도 320x180 기준으로 자른다
    im = im.crop(tuple(round(v * k) for v in BOX))
    frames.append(im.resize(((BOX[2] - BOX[0]) * ZOOM, (BOX[3] - BOX[1]) * ZOOM), Image.NEAREST))
    times.append(t)
dur = [max(20, round(b - a)) for a, b in zip(times, times[1:])] + [FRAME_MS]   # 실제로 찍힌 간격대로
pal = frames[len(frames) // 2].quantize(colors=160, method=Image.MEDIANCUT)
q = [f.quantize(palette=pal, dither=Image.NONE) for f in frames]
q[0].save(OUT, save_all=True, append_images=q[1:], duration=dur, loop=0, optimize=True)
print(len(frames), 'frames ->', OUT, os.path.getsize(OUT) // 1024, 'KB')
