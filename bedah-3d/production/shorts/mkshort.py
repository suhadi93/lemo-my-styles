# usage: mkshort.py SRC START END OUT "LINE1|LINE2" "ACCENT_LINE"
import sys, subprocess
from PIL import Image, ImageDraw, ImageFont
src, a, b, out, top, acc = sys.argv[1:7]
FONT = '/home/user/long3/film/fonts/Figtree.ttf'
def font(sz):
    f = ImageFont.truetype(FONT, sz)
    try: f.set_variation_by_name('Black')
    except Exception: pass
    return f
W, H = 1080, 1920
img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
def line(txt, y, sz, col):
    f = font(sz)
    w = d.textlength(txt, font=f)
    while w > 1000:
        sz -= 4; f = font(sz); w = d.textlength(txt, font=f)
    d.text(((W - w) / 2, y), txt, font=f, fill=col, stroke_width=8, stroke_fill=(0, 0, 0, 255))
y = 250
for t in top.split('|'):
    line(t, y, 96, (255, 255, 255, 255)); y += 112
line(acc, y + 6, 96, (255, 140, 30, 255))
line('FULL VIDEO: LINK BELOW', 1330, 54, (255, 255, 255, 255))
png = out.replace('.mp4', '_ov.png'); img.save(png)
dur = float(b) - float(a)
vf = ("[0:v]split[a][b];"
      "[a]scale=-2:1920,crop=1080:1920,boxblur=30:2,eq=brightness=-0.25[bg];"
      "[b]scale=1080:608[fg];"
      "[bg][fg]overlay=0:660[v1];[v1][1:v]overlay=0:0,format=yuv420p[v]")
af = f"afade=t=in:d=0.15,afade=t=out:st={dur-0.6:.2f}:d=0.6"
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', a, '-t', f'{dur:.2f}', '-i', src,
  '-i', png, '-filter_complex', vf, '-map', '[v]', '-map', '0:a', '-af', af,
  '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-r', '30', '-c:a', 'aac', '-b:a', '192k',
  '-movflags', '+faststart', out], check=True)
print(out)
