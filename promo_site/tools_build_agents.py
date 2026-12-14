"""에이전트 지도 페이지(agents/index.html) 만들기. 위 막대 · 바닥글은 index.html 에서 가져온다.
지도는 SVG 두 벌: 넓은 화면(가로)과 휴대폰(세로). 글자는 data-i18n 이라 언어를 바꾸면 같이 바뀐다 (번역은 i18n.js 의 ag.*).
지도 모양은 stairs_agents/graph.py 의 흐름과 개발 루프 뒤의 Refactor 를 따른다.

실행: 저장소 맨 위에서  python promo_site/tools_build_agents.py   (index.html 의 위 막대 · 바닥글을 고쳤을 때도)
"""
import io, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
KO = {  # 지도 글자 (한국어 원본)
    'idea': '아이디어', 'plan': 'Planner', 'plan2': '할 일 정하기', 'pqa': 'Plan QA', 'pqa2': '규칙 검사', 'ok': '사람 승인?',
    'mech': 'Mechanics', 'mech2': '수치와 규칙', 'des': 'Designer', 'des2': '그림 · 소리', 'dqa': 'Design QA', 'dqa2': '그림 · 소리 검사',
    'dev': 'Developer', 'dev2': '코드', 'vqa': 'Dev QA', 'vqa2': '코드 검사', 'ref': 'Refactor', 'ref2': '코드 정리',
    'pub': 'Publisher', 'pub2': '합치고 시험', 'game': '게임', 'redo': '다시 짜기', 'redraw': '다시 만들기', 'fix': '고치기',
}


def t(k, x, y, cls, anchor='middle'):
    return '<text class="%s" x="%g" y="%g" text-anchor="%s" data-i18n="ag.%s">%s</text>' % (cls, x, y, anchor, k, KO[k])


def box(x, y, w, h, kind, k, sub=None):
    cx, cy = x + w / 2, y + h / 2
    r = h / 2 if kind == 'ok' else 10
    s = '<rect class="b %s" x="%g" y="%g" width="%g" height="%g" rx="%g"/>' % (kind, x, y, w, h, r)
    return s + (t(k, cx, cy - 5, 'n') + t(sub, cx, cy + 19, 's') if sub else t(k, cx, cy + 8, 'n ' + kind + '-t'))


def line(pts, kind='go', head=True):
    return '<polyline class="l %s" points="%s"%s/>' % (kind, ' '.join('%g,%g' % p for p in pts), ' marker-end="url(#%s)"' % ('ar' if kind == 'go' else 'ab') if head else '')


DEFS = ('<defs><marker id="ar" markerWidth="9" markerHeight="8" refX="8" refY="4" orient="auto" markerUnits="userSpaceOnUse" viewBox="0 0 9 8"><path d="M0 0L9 4L0 8z" fill="#E8E6DF"/></marker>'
        '<marker id="ab" markerWidth="9" markerHeight="8" refX="8" refY="4" orient="auto" markerUnits="userSpaceOnUse" viewBox="0 0 9 8"><path d="M0 0L9 4L0 8z" fill="#C25555"/></marker></defs>')

# ---- 넓은 화면
w = [DEFS]
w += [line([(150, 56), (190, 56)]), line([(340, 56), (380, 56)]), line([(530, 56), (570, 56)]), line([(710, 56), (750, 56)]),
      line([(825, 96), (825, 134), (80, 134), (80, 220), (190, 220)]), line([(80, 220), (80, 350), (190, 350)]),
      line([(340, 220), (380, 220)]), line([(530, 220), (570, 220)]), line([(340, 350), (380, 350)]), line([(530, 350), (570, 350)]),
      line([(710, 220), (738, 220), (738, 285), (766, 285)]), line([(720, 350), (738, 350), (738, 285)], head=False), line([(916, 285), (944, 285)]),
      line([(455, 96), (455, 116), (265, 116), (265, 98)], 'back'), line([(455, 260), (455, 280), (265, 280), (265, 262)], 'back'), line([(455, 390), (455, 410), (265, 410), (265, 392)], 'back')]
w += [box(20, 16, 130, 80, 'g', 'idea'), box(190, 16, 150, 80, 'g', 'plan', 'plan2'), box(380, 16, 150, 80, 'q', 'pqa', 'pqa2'), box(570, 28, 140, 56, 'ok', 'ok'), box(750, 16, 150, 80, 'g', 'mech', 'mech2'),
      box(190, 180, 150, 80, 'm', 'des', 'des2'), box(380, 180, 150, 80, 'q', 'dqa', 'dqa2'), box(570, 192, 140, 56, 'ok', 'ok'),
      box(190, 310, 150, 80, 'm', 'dev', 'dev2'), box(380, 310, 150, 80, 'q', 'vqa', 'vqa2'), box(570, 310, 150, 80, 'm', 'ref', 'ref2'),
      box(766, 245, 150, 80, 'g', 'pub', 'pub2'), box(944, 245, 96, 80, 'e', 'game'),
      t('redo', 360, 112, 'r'), t('redraw', 360, 276, 'r'), t('fix', 360, 406, 'r')]
WIDE = '<svg class="map wide" viewBox="0 0 1060 424" role="img" aria-labelledby="map-h">%s</svg>' % ''.join(w)

# ---- 휴대폰: 위에서 아래로
p = [DEFS.replace('"ar"', '"ar2"').replace('"ab"', '"ab2"')]
L, R = 87, 273
p += [line([(180, 54), (180, 82)]), line([(180, 148), (180, 182)]), line([(180, 248), (180, 276)]), line([(180, 328), (180, 356)]),
      line([(180, 422), (180, 444), (L, 444), (L, 466)]), line([(180, 444), (R, 444), (R, 466)]),
      line([(L, 532), (L, 572)]), line([(R, 532), (R, 572)]), line([(L, 638), (L, 673)]), line([(R, 638), (R, 666)]),
      line([(L, 725), (L, 758), (180, 758), (180, 780)]), line([(R, 732), (R, 758), (180, 758)], head=False), line([(180, 846), (180, 874)]),
      line([(255, 215), (290, 215), (290, 115), (257, 115)], 'back'), line([(14, 605), (6, 605), (6, 499), (14, 499)], 'back'), line([(346, 605), (354, 605), (354, 499), (346, 499)], 'back')]
p += [box(105, 6, 150, 48, 'g', 'idea'), box(105, 82, 150, 66, 'g', 'plan', 'plan2'), box(105, 182, 150, 66, 'q', 'pqa', 'pqa2'), box(105, 276, 150, 52, 'ok', 'ok'), box(105, 356, 150, 66, 'g', 'mech', 'mech2'),
      box(14, 466, 146, 66, 'm', 'des', 'des2'), box(14, 572, 146, 66, 'q', 'dqa', 'dqa2'), box(14, 673, 146, 52, 'ok', 'ok'),
      box(200, 466, 146, 66, 'm', 'dev', 'dev2'), box(200, 572, 146, 66, 'q', 'vqa', 'vqa2'), box(200, 666, 146, 66, 'm', 'ref', 'ref2'),
      box(105, 780, 150, 66, 'g', 'pub', 'pub2'), box(105, 874, 150, 52, 'e', 'game'),
      t('redo', 296, 170, 'r', 'start'), t('redraw', L - 8, 557, 'r', 'end'), t('fix', R + 8, 557, 'r', 'start')]
TALL = '<svg class="map tall" viewBox="0 0 360 932" role="img" aria-labelledby="map-h">%s</svg>' % ''.join(p).replace('url(#ar)', 'url(#ar2)').replace('url(#ab)', 'url(#ab2)')

src = io.open(os.path.join(HERE, 'index.html'), encoding='utf-8').read()
header = re.search(r'<header class="nav">.*?</header>', src, re.S).group(0)
footer = re.search(r'<footer class="foot">.*?</footer>', src, re.S).group(0)
header = header.replace(' aria-current="page"', '').replace('data-page="agents/"', 'data-page="agents/" aria-current="page"').replace('href="agents/"', 'href="./"').replace('href="demo/"', 'href="../demo/"').replace('href="./" data-page=""', 'href="../" data-page=""')
html = '''<!DOCTYPE html>
<html lang="ko" data-meta="agents">
<!-- 만든 파일: tools_build_agents.py. 고치려면 그 스크립트를 고치고 다시 실행 -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>에이전트 지도 — 승급의 계단</title>
<meta name="description" content="승급의 계단을 만든 AI 에이전트들. 일은 나눠 맡고, 결재는 사람이 합니다.">
<meta name="theme-color" content="#1E1F22">
<link rel="canonical" href="https://idontwanttoclockin.vercel.app/agents/">
<meta property="og:type" content="website">
<meta property="og:url" content="https://idontwanttoclockin.vercel.app/agents/">
<meta property="og:title" content="승급의 계단 · Stairs of Promotion — Agents">
<meta property="og:description" content="승급의 계단을 만든 AI 에이전트들. 일은 나눠 맡고, 결재는 사람이 합니다.">
<meta property="og:image" content="https://idontwanttoclockin.vercel.app/assets/story_2_notice.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../assets/icon-192.png">
<link rel="stylesheet" href="../style.css">
</head>
<body class="agents">

%s

<main>
<section class="sec">
  <h2 id="map-h" data-i18n="ag.h2">이 게임, 이렇게 만들었습니다</h2>
  <p class="lead" data-i18n="ag.lead">일은 AI 에이전트들이 나눠 맡고, 결재는 사람이 합니다.</p>
  <div class="map-box">
    %s
    %s
  </div>
  <ol class="steps">
    <li><h3 data-i18n="ag.s1h">계획</h3><p data-i18n="ag.s1p">아이디어를 주면 Planner가 할 일을 정합니다. Plan QA가 규칙에 어긋난 데가 없는지 살피고, 사람이 승인해야 일이 시작됩니다.</p></li>
    <li><h3 data-i18n="ag.s2h">제작</h3><p data-i18n="ag.s2p">Mechanics가 게임 수치와 규칙을 정하면 Designer는 그림과 소리를, Developer는 코드를 동시에 만듭니다. QA 검사에서 걸리면 고쳐서 다시 냅니다. 그림과 소리는 사람이 한 번 더 보고, 코드는 Refactor가 게임 동작은 그대로 둔 채 깔끔하게 정리합니다.</p></li>
    <li><h3 data-i18n="ag.s3h">완성</h3><p data-i18n="ag.s3p">Publisher가 둘을 합쳐 제대로 돌아가는지 시험하고 나면, 게임이 나옵니다.</p></li>
  </ol>
</section>
</main>

%s

<script src="../i18n.js"></script>
<script src="../site.js"></script>
<script src="../music.js"></script>
</body>
</html>
''' % (header, WIDE, TALL, footer)
os.makedirs(os.path.join(HERE, 'agents'), exist_ok=True)
io.open(os.path.join(HERE, 'agents', 'index.html'), 'w', encoding='utf-8', newline='\n').write(html)
print('agents/index.html')
