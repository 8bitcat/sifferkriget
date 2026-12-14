# Prestationsbilderna för Game Center (1024×1024 PNG utan alfa) i Add & Conquers stil: mörkt kort som menyerna, blå och
# röd ram (spelets två arméer), en guldmedalj och medaljens symbol mitt i. Ingen text, så samma bild passar båda språken.
#   python app/tools/gamecenter-bilder.py      → app/store/gamecenter/<id>.png (id = sista delen av vendorIdentifier)
import os
from PIL import Image, ImageDraw, ImageFont

UT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'store', 'gamecenter')
EMOJI = 'C:/Windows/Fonts/seguiemj.ttf'
# samma ordning och symboler som js/config.js MEDALS
MEDALJER = [('m_first', '🎖️'), ('m_boss1', '💀'), ('m_big25', '👹'), ('m_half', '🏅'), ('m_mega', '🤖'), ('m_krist', '💎'),
            ('m_titan', '👑'), ('m_arsenal', '🧰'), ('m_army1k', '🪖'), ('m_gates', '🚪'), ('m_daily', '📋'), ('m_rich', '💰')]


def bild(sym):
    S = 1024
    im = Image.new('RGB', (S, S), (16, 22, 34))
    d = ImageDraw.Draw(im)
    # himmel som spelets stad (ljusblå) uppe, mörkt kort nere
    for y in range(S):
        k = y / S
        d.line([(0, y), (S, y)], fill=(int(168 - 140 * k), int(189 - 160 * k), int(214 - 170 * k)))
    # ram: blå armén till vänster, röda till höger
    d.rounded_rectangle([40, 40, S - 40, S - 40], radius=120, outline=(224, 69, 58), width=36)
    bla = Image.new('RGB', (S, S), (0, 0, 0)); ImageDraw.Draw(bla).rounded_rectangle([40, 40, S - 40, S - 40], radius=120, outline=(42, 134, 238), width=36)
    mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle([40, 40, S - 40, S - 40], radius=120, outline=255, width=36)
    ImageDraw.Draw(mask).rectangle([S // 2, 0, S, S], fill=0)
    im.paste(bla, (0, 0), mask)
    # guldmedaljen
    cx, cy, r = S // 2, S // 2 + 20, 330
    d.polygon([(cx - 170, 90), (cx - 40, 90), (cx + 20, cy - r + 40), (cx - 110, cy - r + 60)], fill=(42, 134, 238))
    d.polygon([(cx + 170, 90), (cx + 40, 90), (cx - 20, cy - r + 40), (cx + 110, cy - r + 60)], fill=(224, 69, 58))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(154, 111, 16))
    d.ellipse([cx - r + 26, cy - r + 26, cx + r - 26, cy + r - 26], fill=(232, 179, 31))
    d.ellipse([cx - r + 70, cy - r + 70, cx + r - 70, cy + r - 70], fill=(248, 214, 110))
    # symbolen
    f = ImageFont.truetype(EMOJI, 109)
    tmp = Image.new('RGBA', (160, 160), (0, 0, 0, 0))
    ImageDraw.Draw(tmp).text((80, 80), sym, font=f, embedded_color=True, anchor='mm')
    tmp = tmp.resize((400, 400), Image.LANCZOS)
    im.paste(tmp, (cx - 200, cy - 200), tmp)
    return im


os.makedirs(UT, exist_ok=True)
for gid, sym in MEDALJER:
    bild(sym).save(os.path.join(UT, gid + '.png'))
    print('bild', gid)
