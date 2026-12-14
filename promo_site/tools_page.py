"""아래 페이지(agents/, creators/)의 겉틀: <head>, 위 막대, 바닥글. 막대와 바닥글은 index.html 에서 가져온다."""
import io, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = 'https://idontwanttoclockin.vercel.app/'


def write_page(name, tool, title, desc, og_title, main, scripts=()):
    src = io.open(os.path.join(HERE, 'index.html'), encoding='utf-8').read()
    header = re.search(r'<header class="nav">.*?</header>', src, re.S).group(0).replace(' aria-current="page"', '')
    footer = re.search(r'<footer class="foot">.*?</footer>', src, re.S).group(0)

    def link(m):
        p = m.group(1)
        return 'href="../%s" data-page="%s"%s' % (p, p, ' aria-current="page"' if p == name + '/' else '')
    header, n = re.subn(r'href="[^"]*" data-page="([^"]*)"', link, header)
    assert n >= 3 and ' aria-current' in header, name
    js = ''.join('<script src="%s"></script>\n' % s for s in ['../i18n.js', '../site.js', *scripts, '../music.js', '../clicks.js'])
    html = f'''<!DOCTYPE html>
<html lang="ko" data-meta="{name}">
<!-- 만든 파일: {tool}. 고치려면 그 스크립트를 고치고 다시 실행 -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#1E1F22">
<link rel="canonical" href="{SITE}{name}/">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}{name}/">
<meta property="og:title" content="{og_title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{SITE}assets/story_2_notice.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../assets/icon-192.png">
<link rel="stylesheet" href="../style.css">
</head>
<body class="sub {name}">

{header}

<main>
{main}
</main>

{footer}

{js}</body>
</html>
'''
    os.makedirs(os.path.join(HERE, name), exist_ok=True)
    io.open(os.path.join(HERE, name, 'index.html'), 'w', encoding='utf-8', newline='\n').write(html)
    print(name + '/index.html')
