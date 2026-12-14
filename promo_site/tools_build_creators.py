"""만든 사람들 페이지(creators/index.html) 만들기. 카드 셋은 creators.js 가 저장된 글(/api/creators)로 그린다.

실행: 저장소 맨 위에서  python promo_site/tools_build_creators.py   (index.html 의 위 막대 · 바닥글을 고쳤을 때도)
"""
from tools_page import write_page

CARD = '''    <li class="creator is-empty"><div class="photo"></div><h3>이름</h3><p class="role">맡은 일</p><blockquote>여기에 한마디가 들어갑니다.</blockquote></li>'''
MAIN = '''<section class="sec">
  <h2 data-i18n="cr.h2">만든 사람들의 한마디</h2>
  <p class="lead" data-i18n="cr.lead">이 회사를 지은 사람들입니다. 퇴근은 아직입니다.</p>
  <ul class="creator-list" id="creators">
%s
  </ul>
</section>''' % '\n'.join([CARD] * 3)
write_page('creators', 'tools_build_creators.py', '만든 사람들 — 승급의 계단', '승급의 계단을 만든 사람들의 한마디.',
           '승급의 계단 · Stairs of Promotion — Creators', MAIN, ['../creators.js'])
