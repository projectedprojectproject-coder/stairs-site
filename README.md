# 승급의 계단 (Stairs of Promotion · 升职阶梯) — 홍보 사이트

게임 **승급의 계단** 홍보 사이트입니다. 빌드 과정 없는 정적 사이트로, Vercel에 그대로 올립니다.

| 폴더 | 내용 |
|---|---|
| `promo_site/` | 홍보 사이트 (`index.html`, `style.css`, `site.js`, `i18n.js`, `music.js`, `stage.js`, `assets/`). "D-30" 한 화면: 음악 끄기, 언어 고르기, itch.io 로 가는 단추, 아래 링크. 한국어 · English · 中文 — 오른쪽 위에서 고르거나 `?lang=ko|en|zh` |
| `vercel.json` | `promo_site/` 를 주소 맨 위(`/`)에서 보여 준다. 예전 `/promo_site/` 주소는 `/` 로 보낸다 |

- 사이트 그림은 게임 시트에서 잘라 낸 주인공(`tools_crop_sprites.py`), 공유 미리보기용 게임 화면(`tools_capture_story.py`), 슬라이드쇼용 게임 화면(`tools_capture_shots.py` → `assets/game_*.png`)이다. 이 스크립트들은 게임(`demo_api/`)이 있는 게임 저장소에서 돌린다.
- `stage.js`: D-30 뒤의 게임 화면 슬라이드쇼(30초마다, 불투명도 30%)와 주인공 위 한마디(10초마다). 한마디는 게임 오버 문구와 그 번역이고, 몇몇은 일부 낱말만 빨간 글씨(`stage.js` 에서 *별표* 로 표시), 회색 두 줄, 노란 한 줄, 파란 한 줄은 사이트에만 있다.
- 배경 음악(`promo_site/assets/office_beat.mp3`)은 샘플 없이 코드로 합성한 것: `tools_office_beat.js`(신시사이저)를 고치고 `python promo_site/tools_render_music.py` 로 다시 만든다 (playwright, numpy, ffmpeg 필요). 첫 클릭·키 입력 때 시작하고, 위 막대의 단추로 끈다.
- 만든 사람들: `/creators/` (`promo_site/creators/`, `creators.js`). 글은 사이트에서 고친다: 음악 단추를 10번 누르고 열쇠를 넣는다. 저장은 `api/creators.mjs` 가 Vercel Blob(비공개)에 한다 — Blob 저장소를 프로젝트에 연결해야 저장된다. 사이트가 다 되면 고치기 기능은 빼고 글을 페이지에 박아 넣을 예정.
- 에이전트 지도: `/agents/` (`promo_site/agents/`). `python promo_site/tools_build_agents.py` 가 만든다: 지도는 SVG(넓은 화면 · 휴대폰 두 벌), 글은 `i18n.js` 의 `ag.*`. `index.html` 의 위 막대나 바닥글을 고치면 다시 돌린다.
- 체험판: `/demo/` (`promo_site/demo/`). 최신 게임을 `python promo_site/tools_build_demo.py <게임 저장소의 demo_api 폴더>` 로 잠가 만든 사본이다 (직접 고치지 말 것): 첫 입력과 함께 1층부터, 40층에서 끝. 다른 모드 · 장애물 보기 · 주소 매개변수(lang 빼고)는 막혀 있다.
- 배포: https://idontwanttoclockin.vercel.app (옛 주소 stairs-site-nu.vercel.app 도 열린다. Vercel, `main` 에 푸시하면 다시 배포). 공유 미리보기(`og:*`)도 이 주소를 쓴다.
- 공유 미리보기는 언어별: `vercel.json` 의 rewrites 가 `/?lang=en` · `/?lang=zh` 는 `page.en.html` · `page.zh.html`, 그 밖은 `page.ko.html` 로 보낸다 (`<head>` 의 제목·설명만 번역, 그림은 같음). rewrites 는 같은 이름 파일이 있으면 안 먹어서 `.vercelignore` 가 `promo_site/index.html` 을 뺀다. (파일 이름이 `index.*` 이면 Vercel 이 폴더 주소에 먼저 내보내서 `page.*`.) `index.html` 이나 `i18n.js` 를 고치면 `python promo_site/tools_build_share_pages.py` 로 세 파일을 다시 만든다 (node 필요). 사이트에서 언어를 고르면 주소에 `?lang=` 이 붙어, 그 주소를 복사하면 그 언어 미리보기가 뜬다.
- 전체 게임: https://stairs-of-promotion.itch.io/stairs-of-promotion (무료, 브라우저에서 플레이). 사이트의 "업무 시작" 단추와 아래 itch.io 링크가 여기로 간다.
- 문의: stairsofpromotion@gmail.com. SNS: https://www.instagram.com/stairsofpromotion

## 내 컴퓨터에서 보기

```
python -m http.server 8805
```
뒤 http://localhost:8805/promo_site/ 를 연다.

## 사람 클릭 수 (Supabase)

`promo_site/clicks.js` 가 첫 화면 · Agents · Creators 에서 사람이 누른 횟수만 Supabase 프로젝트 `stairs-site` 에 더한다 (체험판 안에서 누른 것은 세지 않는다). 표 만들기는 `promo_site/tools_clicks.sql`. 보는 곳: Supabase > Table Editor 의 `human_click_total` (전체) 와 `human_clicks` (날짜별, 한국 시각). `clicks.js` 안의 열쇠는 공개용이라 더하기만 된다.

## 피드백 벽 (Supabase)

`/feedback/` 의 포스트잇은 Supabase 프로젝트 `stairs-site` 의 `feedback_notes` 에 있고, 붙이면 바로 모두에게 보인다. 가리려면 Table Editor 에서 그 줄의 `hidden` 을 켠다. 한 장 200자, 링크 금지, 한 사람이 10분에 3장까지. 표와 규칙은 `promo_site/tools_feedback.sql`, 페이지는 `tools_build_feedback.py` 로 만든다.
