"""승급의 계단 홍보 사이트용 스프라이트 자르기.

게임 시트(demo_api/assets)에서 프레임을 그대로 잘라 promo_site/assets 에 둔다.
새로 그리거나 고치지 않는다: 프레임을 자르고, 여러 프레임은 가로 띠로 잇고, 빈 테두리만 덜어 낸다.
크기를 키우는 것은 브라우저(image-rendering: pixelated)가 한다.
페이지가 쓰는 것만 만든다. 공유 미리보기 그림(story_2_notice.png)은 tools_capture_story.py.

실행: 저장소 맨 위에서  python promo_site/tools_crop_sprites.py
"""
import json, os, shutil
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'demo_api', 'assets')
OUT = os.path.join(ROOT, 'promo_site', 'assets')
os.makedirs(OUT, exist_ok=True)
DEF = json.load(open(os.path.join(SRC, 'sprite_definition.json'), encoding='utf-8'))['sprites']


def frames(sheet, row, cols):
    d = DEF[sheet]
    im = Image.open(os.path.join(SRC, d['file'])).convert('RGBA')
    fw, fh = d['frame_w'], d['frame_h']
    return [im.crop((c * fw, row * fh, (c + 1) * fw, (row + 1) * fh)) for c in cols]


def strip(name, fs, pad=1):
    """프레임들을 같은 빈 테두리로 덜어 가로 띠로 잇는다 (모든 프레임에 같은 상자를 써서 움직임이 흔들리지 않게)."""
    box = None
    for f in fs:
        b = f.getbbox()
        if b:
            box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    w0, h0 = fs[0].size
    box = (max(0, box[0] - pad), max(0, box[1] - pad), min(w0, box[2] + pad), min(h0, box[3] + pad))
    w, h = box[2] - box[0], box[3] - box[1]
    out = Image.new('RGBA', (w * len(fs), h), (0, 0, 0, 0))
    for i, f in enumerate(fs):
        out.paste(f.crop(box), (i * w, 0))
    out.save(os.path.join(OUT, name + '.png'))
    print(name, 'w=%d h=%d n=%d' % (w, h, len(fs)))   # index.html 의 --w --h --n


A = DEF['player']['animations']
strip('player_0_idle', frames('player', 0, A['idle']['frames']))      # 사원 (player.png 0행)

# 통째로 쓰는 그림은 그대로 복사
for f in ['icon-192.png']:
    shutil.copyfile(os.path.join(ROOT, 'demo_api', f), os.path.join(OUT, f))
