// 만든 사람들의 한마디: 읽기(GET)와 고치기(POST, 관리자 열쇠 필요).
// 글은 Vercel Blob(비공개 저장소)의 creators.json 하나에 둔다. 환경 변수 (Vercel 프로젝트 설정):
//   BLOB_READ_WRITE_TOKEN  Blob 저장소를 프로젝트에 연결하면 저절로 들어온다 (또는 BLOB_STORE_ID)
//   ADMIN_KEY              (선택) 열쇠를 바꿀 때. 넣으면 아래 KEY_HASH 대신 이것을 쓴다. 6자 이상
// 이 저장소는 공개다: 열쇠를 글자 그대로 여기나 README, 커밋에 적지 말 것. KEY_HASH 는 되돌릴 수 없게 바꾼 값(scrypt)이다.
import { createHash, scryptSync, timingSafeEqual } from 'node:crypto';
import { BlobNotFoundError, get, head, put } from '@vercel/blob';

const FILE = 'creators.json', COUNT = 3, LANGS = ['ko', 'en', 'zh'];
const MAX = { name: 40, role: 60, words: 1200 }, MAX_PHOTO = 200000, MIN_KEY = 6;
const KEY_HASH = 'scrypt:75afbcea3f7454b9008ed247691a9504:df2732090f8c9182539e09e4814e0844ee30876b7f51e620cdef84952c60cf6c';

const empty = () => ({ creators: Array.from({ length: COUNT }, () => ({ photo: null, texts: {} })) });
const json = (body, status = 200, cache = 'no-store') => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' } });
const hasStore = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

// 저장할 때 견줄 etag. get() 이 주는 것은 꼴이 달라(약한 etag) 저장이 거절되므로 head() 로 받는다. 본문보다 먼저 읽어야 그 사이의 저장을 알아챈다
async function version() {
  try { return (await head(FILE)).etag; } catch (e) { if (e instanceof BlobNotFoundError) return null; throw e; }
}
async function load() {
  const r = await get(FILE, { access: 'private', useCache: false });
  if (!r || !r.stream) return empty();
  return JSON.parse(await new Response(r.stream).text());
}
const clean = s => s.normalize('NFC').replace(/\s+/g, '');   // 맥의 풀어 쓴 한글, 띄어쓰기 차이는 봐준다
function keyOk(k) {
  if (typeof k !== 'string' || k.length > 200) return false;
  const own = clean(process.env.ADMIN_KEY || '');
  if (own.length >= MIN_KEY) { const h = s => createHash('sha256').update(s).digest(); return timingSafeEqual(h(clean(k)), h(own)); }
  const [, salt, hash] = KEY_HASH.split(':');
  return timingSafeEqual(scryptSync(clean(k), Buffer.from(salt, 'hex'), 32, { N: 65536, r: 8, p: 1, maxmem: 2 ** 27 }), Buffer.from(hash, 'hex'));
}

export async function GET() {
  if (!hasStore()) return json(empty(), 200, 'public, max-age=0, s-maxage=30');
  try { return json(await load(), 200, 'public, max-age=0, s-maxage=300, stale-while-revalidate=600'); }
  catch (e) { console.error(e); return json({ error: 'store' }, 502); }
}

export async function POST(request) {
  let b;
  try { const t = await request.text(); if (t.length > 400000) return json({ error: 'big' }, 413); b = JSON.parse(t); } catch (e) { return json({ error: 'bad' }, 400); }
  if (!b || !keyOk(b.key)) { await new Promise(r => setTimeout(r, 1000)); return json({ error: 'key' }, 401); }   // 틀리면 늦게 답해 마구 넣어 보기 어렵게
  if (!hasStore()) return b.check ? json(empty()) : json({ error: 'setup' }, 503);
  try {
    if (b.check) return json(await load());
    if (!Number.isInteger(b.index) || b.index < 0 || b.index >= COUNT) return json({ error: 'bad' }, 400);
    const texts = {};
    for (const l of LANGS) {
      const t = b.texts && b.texts[l]; if (!t) continue;
      texts[l] = {};
      for (const f in MAX) { const v = t[f] == null ? '' : t[f]; if (typeof v !== 'string' || v.length > MAX[f]) return json({ error: 'bad' }, 400); texts[l][f] = v.trim(); }
    }
    const p = b.photo;   // 없으면 그대로, null 이면 지우기, 글이면 새 사진
    if (p != null && (typeof p !== 'string' || p.length > MAX_PHOTO || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(p))) return json({ error: 'photo' }, 400);
    for (let n = 0; ; n++) {   // 둘이 동시에 저장하면 새로 읽어 다시 (남의 글을 덮지 않게)
      const etag = await version(), data = await load(), c = data.creators[b.index];
      Object.assign(c.texts, texts); if (p !== undefined) c.photo = p;
      try {
        await put(FILE, JSON.stringify(data), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: !!etag, cacheControlMaxAge: 60, ...(etag ? { ifMatch: etag } : {}) });
        return json(data);
      } catch (e) { if (n >= 3) throw e; await new Promise(r => setTimeout(r, 150 * (n + 1))); }
    }
  } catch (e) { console.error(e); return json({ error: 'store' }, 502); }
}
