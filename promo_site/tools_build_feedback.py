"""피드백 페이지(feedback/index.html) 만들기. 포스트잇은 feedback.js 가 Supabase 에서 읽어 붙인다 (표: tools_feedback.sql).

실행: 저장소 맨 위에서  python promo_site/tools_build_feedback.py   (index.html 의 위 막대 · 바닥글을 고쳤을 때도)
"""
from tools_page import write_page

MAIN = '''<section class="sec">
  <h2 data-i18n="fb.h2">한마디 붙이고 가세요</h2>
  <p class="lead" data-i18n="fb.lead">칭찬도 항의도 포스트잇 한 장이면 됩니다. 붙이면 바로 모두에게 보입니다.</p>
  <ul class="wall" id="wall"></ul>
  <p class="fb-note" data-i18n="fb.note">연락처 같은 개인 정보는 적지 마세요. 답장이 필요하면 <a href="mailto:stairsofpromotion@gmail.com">메일</a>로 보내 주세요.</p>
</section>'''
write_page('feedback', 'tools_build_feedback.py', '피드백 — 승급의 계단', '승급의 계단에 하고 싶은 말을 포스트잇으로 남겨 주세요.',
           '승급의 계단 · Stairs of Promotion — Feedback', MAIN, ['../feedback.js'])
