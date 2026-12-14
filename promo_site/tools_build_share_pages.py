"""언어별 공유 미리보기 페이지 만들기.

링크 미리보기(카카오톡·디스코드·X 등)는 스크립트를 돌리지 않고 HTML의 <head>만 읽는다.
그래서 index.html 을 본떠 page.en.html · page.zh.html 을 만들고 <head>의 제목·설명·og 태그만
i18n.js 의 영어·중국어 글로 바꾼다. 본문은 그대로 (언어는 site.js 가 바꾼다). page.ko.html 은 index.html 그대로.
Vercel(vercel.json 의 rewrites)이 /promo_site/?lang=en 은 page.en.html, ?lang=zh 는 page.zh.html, 그 밖은 page.ko.html 로 보낸다.
(rewrites 는 그 주소에 파일이 있으면 안 먹는다: 배포에서는 .vercelignore 로 index.html 을 빼고, 만든 파일 이름은 index.* 가 아니게 — Vercel 은 /promo_site/ 에 index.* 를 먼저 찾는다)

index.html 이나 i18n.js 를 고친 뒤 다시 실행: 저장소 맨 위에서  python promo_site/tools_build_share_pages.py
(i18n.js 를 읽는 데 node 가 필요하다)
"""
import html, io, json, os, re, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = 'https://idontwanttoclockin.vercel.app/promo_site/'
LOCALE = {'ko': 'ko_KR', 'en': 'en_US', 'zh': 'zh_CN'}
HTML_LANG = {'en': 'en', 'zh': 'zh-Hans'}

js = "global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.STAIRS_I18N))"
DICT = json.loads(subprocess.check_output(['node', '-e', js, os.path.join(HERE, 'i18n.js')]).decode('utf-8'))
src = io.open(os.path.join(HERE, 'index.html'), encoding='utf-8').read()
# i18n.js 의 한국어 탭 제목·설명이 index.html 과 같은지 (site.js 가 한국어로 돌아올 때 쓴다)
assert html.unescape(re.search(r'<title>([^<]*)</title>', src).group(1)) == DICT['ko']['meta.title'], 'i18n.js ko meta.title 을 index.html 과 맞추기'
assert html.unescape(re.search(r'<meta name="description" content="([^"]*)"', src).group(1)) == DICT['ko']['meta.desc'], 'i18n.js ko meta.desc 를 index.html 과 맞추기'


def put(doc, pattern, value):
    """pattern 의 (앞)(값)(뒤) 에서 값만 바꾼다. 꼭 한 번 나와야 한다."""
    out, n = re.subn(pattern, lambda m: m.group(1) + html.escape(value, quote=True) + m.group(3), doc, count=1)
    assert n == 1, pattern
    return out


io.open(os.path.join(HERE, 'page.ko.html'), 'w', encoding='utf-8', newline='\n').write(src)
print('page.ko.html')

for l in ['en', 'zh']:
    d = DICT[l]
    url = SITE + '?lang=' + l
    doc = put(src, r'(<html lang=")([^"]*)(")', HTML_LANG[l])
    doc = put(doc, r'(<title>)([^<]*)(</title>)', d['meta.title'])
    doc = put(doc, r'(<meta name="description" content=")([^"]*)(")', d['meta.desc'])
    doc = put(doc, r'(<link rel="canonical" href=")([^"]*)(")', url)
    doc = put(doc, r'(<meta property="og:url" content=")([^"]*)(")', url)
    doc = put(doc, r'(<meta property="og:title" content=")([^"]*)(")', d['meta.title'])
    doc = put(doc, r'(<meta property="og:description" content=")([^"]*)(")', d['meta.og'])
    doc = put(doc, r'(<meta property="og:image:alt" content=")([^"]*)(")', re.sub('<[^>]+>', '', d['meta.imgalt']))
    doc = put(doc, r'(<meta property="og:locale" content=")([^"]*)(")', LOCALE[l])
    alts = ''.join('<meta property="og:locale:alternate" content="%s">\n' % LOCALE[o] for o in LOCALE if o != l)
    doc = re.sub(r'(?:<meta property="og:locale:alternate" content="[^"]*">\n)+', alts, doc, count=1)
    doc = doc.replace('<!-- 공유 미리보기', '<!-- 만든 파일: tools_build_share_pages.py 가 index.html 에서 만든다. 고치려면 index.html · i18n.js 를 고치고 다시 실행.\n     공유 미리보기', 1)
    io.open(os.path.join(HERE, 'page.%s.html' % l), 'w', encoding='utf-8', newline='\n').write(doc)
    print('page.%s.html' % l)
