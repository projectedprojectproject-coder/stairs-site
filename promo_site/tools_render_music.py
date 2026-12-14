"""배경 음악 assets/office_beat.mp3 만들기: tools_office_beat.js 를 브라우저에서 돌려 한 바퀴를 그린다.

mp3 는 앞뒤에 빈 소리가 붙으므로, 한 바퀴 앞에 끝 1초 · 뒤에 첫 1초를 덧대어 둔다.
music.js 는 1초부터 한 바퀴 길이만큼만 돌려서 이음매가 들리지 않는다 (길이는 music.js 의 LOOP 와 같아야 한다).

실행: 저장소 맨 위에서  python promo_site/tools_render_music.py   (playwright, numpy, ffmpeg 필요)
"""
import base64, os, shutil, subprocess
import numpy as np
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
RATE = 44100


def ffmpeg():
    exe = shutil.which('ffmpeg')
    if exe:
        return exe
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.add_script_tag(path=os.path.join(HERE, 'tools_office_beat.js'))
    chans = pg.evaluate("""async () => {
      const b = await officeBeat();
      return [0, 1].map(c => {
        const u = new Uint8Array(b.getChannelData(c).buffer); let s = '';
        for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
        return btoa(s);
      });
    }""")
    b.close()
x = np.stack([np.frombuffer(base64.b64decode(c), dtype=np.float32) for c in chans], axis=1)
x = x * (0.8 / np.abs(x).max())
x = np.concatenate([x[-RATE:], x, x[:RATE]]).astype('<f4')
out = os.path.join(HERE, 'assets', 'office_beat.mp3')
subprocess.run([ffmpeg(), '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(RATE), '-ac', '2', '-i', 'pipe:0', '-b:a', '112k', out], input=x.tobytes(), check=True)
print('office_beat.mp3', os.path.getsize(out) // 1024, 'KB, loop', (len(x) - 2 * RATE) / RATE, 's')
