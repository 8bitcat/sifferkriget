"""SIFFERKRIGET — bygger alla low poly-modeller i Blender och exporterar en GLB per modell.

    python tools/run_blender.py art/build_models.py

Färg per yta (attributet "Col"), inga texturer. Figurer tittar mot -Y i Blender (= +Z i spelet).
Hjälpfunktionerna (B, model, log_on …) ligger i art/_helpers.py.
"""
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "_helpers.py"), encoding="utf-8").read())


# ---------------------------------------------------------------- soldater (ett nät var, ritas som instanser)

def soldier(name, main, dark, seed, gun_on=True):
    skin, gun, boot = "#f0c39a", "#2b2e33", "#24262b"
    b = B(seed)
    # ben
    for x in (-0.09, 0.09):
        b.add("box", dark, scale=(0.13, 0.15, 0.26), loc=(x, 0, 0.13), vary=0.04)
        b.add("box", boot, scale=(0.14, 0.2, 0.07), loc=(x, -0.025, 0.035), vary=0.03)
    # kropp med väst
    b.add("box", main, scale=(0.36, 0.26, 0.3), loc=(0, 0, 0.41), taper=0.92, vary=0.05)
    b.add("box", dark, scale=(0.38, 0.28, 0.06), loc=(0, 0, 0.29), vary=0.04)  # bälte
    b.add("box", mix(main, "#ffffff", 0.25), scale=(0.2, 0.03, 0.14), loc=(0, -0.135, 0.44), vary=0.03)  # bröstmärke
    # huvud (stort, chibi) med hjälm
    b.add("ico", skin, scale=(0.2, 0.19, 0.19), loc=(0, 0, 0.72), sub=2, vary=0.03)
    b.add("ico", main, scale=(0.235, 0.235, 0.17), loc=(0, 0.01, 0.8), sub=2, vary=0.04)  # hjälm
    b.add("cyl", dark, seg=12, r1=0.25, depth=0.035, loc=(0, 0.0, 0.745), vary=0.03)  # hjälmkant
    for x in (-0.065, 0.065):
        b.add("box", "#1b1c20", scale=(0.04, 0.02, 0.06), loc=(x, -0.185, 0.7), vary=0)  # ögon
    # armar som håller geväret framför sig
    for x in (-0.2, 0.2):
        b.add("box", main, scale=(0.1, 0.24, 0.1), loc=(x, -0.1, 0.45), rot=(0.25, 0, 0), vary=0.04)
        b.add("ico", skin, scale=0.055, loc=(x * 0.55, -0.24, 0.42), vary=0.03)
    if gun_on:
        gun_rifle(b)
    return model(name, b.obj(name))


# ---------------------------------------------------------------- vapen (i soldatens ram: framåt = -Y, händerna vid y -0.24, z 0.42)

R90 = (math.pi / 2, 0, 0)


def gun_rifle(b):
    g = "#2b2e33"
    b.add("box", g, scale=(0.07, 0.48, 0.08), loc=(0.03, -0.32, 0.44), vary=0.03)
    b.add("box", g, scale=(0.05, 0.08, 0.14), loc=(0.03, -0.2, 0.36), vary=0.03)
    b.add("cyl", "#3d4148", seg=6, r1=0.022, depth=0.2, loc=(0.03, -0.56, 0.46), rot=R90, center=True, vary=0.02)


def guns():
    # Gevär: det vanliga
    b = B(301); gun_rifle(b); model("gun_gevar", b.obj("gun_gevar"))
    # Kulspruta: tjock pipa med kylmantel, patronlåda och band
    b = B(302)
    b.add("box", "#33363c", scale=(0.1, 0.42, 0.12), loc=(0.03, -0.3, 0.45), vary=0.03)
    b.add("cyl", "#4a4f57", seg=8, r1=0.05, depth=0.36, loc=(0.03, -0.66, 0.46), rot=R90, center=True, vary=0.03)
    for k in range(4):
        b.add("cyl", "#25272b", seg=8, r1=0.056, depth=0.02, loc=(0.03, -0.53 - k * 0.08, 0.46), rot=R90, center=True, vary=0.02)
    b.add("cyl", "#1e2024", seg=6, r1=0.024, depth=0.1, loc=(0.03, -0.88, 0.46), rot=R90, center=True, vary=0.02)
    b.add("box", "#5c6b3a", scale=(0.14, 0.14, 0.12), loc=(-0.08, -0.28, 0.36), vary=0.04)  # patronlåda
    for k in range(5):
        b.add("box", "#d9a93a", scale=(0.03, 0.025, 0.05), loc=(-0.02 + k * 0.012, -0.3 + k * 0.004, 0.43 + k * 0.012), vary=0.05)
    b.add("box", "#33363c", scale=(0.06, 0.1, 0.16), loc=(0.03, -0.18, 0.37), vary=0.03)
    model("gun_kulspruta", b.obj("gun_kulspruta"))
    # Hagelgevär: trä och två pipor
    b = B(303)
    b.add("box", "#7a4b2a", scale=(0.07, 0.24, 0.1), loc=(0.03, -0.18, 0.4), vary=0.05)
    b.add("box", "#8c5a33", scale=(0.08, 0.16, 0.07), loc=(0.03, -0.38, 0.43), vary=0.05)
    for x in (0.0, 0.06):
        b.add("cyl", "#3a3d44", seg=8, r1=0.026, depth=0.4, loc=(x, -0.6, 0.47), rot=R90, center=True, vary=0.02)
    b.add("cyl", "#1a1b1e", seg=8, r1=0.018, depth=0.012, loc=(0.0, -0.8, 0.47), rot=R90, center=True, vary=0)
    b.add("cyl", "#1a1b1e", seg=8, r1=0.018, depth=0.012, loc=(0.06, -0.8, 0.47), rot=R90, center=True, vary=0)
    model("gun_hagel", b.obj("gun_hagel"))
    # Raketgevär: grönt rör på axeln med en röd raket i mynningen
    b = B(304)
    b.add("cyl", "#4f6b35", seg=10, r1=0.085, depth=0.78, loc=(0.12, -0.25, 0.6), rot=R90, center=True, vary=0.04)
    for y in (0.12, -0.62):
        b.add("cyl", "#2f3a24", seg=10, r1=0.095, depth=0.06, loc=(0.12, y, 0.6), rot=R90, center=True, vary=0.03)
    b.add("cone", "#d8402f", seg=8, r1=0.07, r2=0.0, depth=0.16, loc=(0.12, -0.72, 0.6), rot=R90, center=True, vary=0.03)
    b.add("box", "#2f3a24", scale=(0.05, 0.1, 0.16), loc=(0.12, -0.3, 0.48), vary=0.03)
    b.add("box", "#c9a227", scale=(0.03, 0.12, 0.06), loc=(0.2, -0.3, 0.66), vary=0.03)  # sikte
    model("gun_raket", b.obj("gun_raket"))
    # Laser: vit och turkos, lysande remsor och en ring vid mynningen
    b = B(305)
    b.add("box", "#eef2f6", scale=(0.09, 0.4, 0.11), loc=(0.03, -0.32, 0.45), taper=0.85, vary=0.03)
    b.add("box", "#3ff0ff", scale=(0.095, 0.3, 0.025), loc=(0.03, -0.32, 0.47), vary=0.02)
    b.add("box", "#c7ccd4", scale=(0.05, 0.08, 0.14), loc=(0.03, -0.2, 0.36), vary=0.03)
    b.add("cyl", "#9aa3ae", seg=10, r1=0.05, depth=0.06, loc=(0.03, -0.56, 0.45), rot=R90, center=True, vary=0.02)
    b.add("cyl", "#3ff0ff", seg=10, r1=0.032, depth=0.08, loc=(0.03, -0.6, 0.45), rot=R90, center=True, vary=0.02)
    model("gun_laser", b.obj("gun_laser"))


def crate():
    """Vapenlådan: grön trälåda med metallhörn och gult band. Skjuts upp."""
    b = B(311)
    b.add("box", "#5d7040", scale=(1.7, 1.2, 1.1), loc=(0, 0, 0.55), vary=0.05)
    for z in (0.2, 0.55, 0.9):
        b.add("box", "#4a5a33", scale=(1.74, 1.24, 0.06), loc=(0, 0, z), vary=0.04)
    for x in (-0.86, 0.86):
        for y in (-0.6, 0.6):
            b.add("box", "#8d949e", scale=(0.12, 0.12, 1.14), loc=(x, y, 0.57), vary=0.03)
    b.add("box", "#f2c230", scale=(1.0, 1.26, 0.22), loc=(0, 0, 0.72), vary=0.03)
    b.add("box", "#3c4a2a", scale=(1.6, 1.1, 0.08), loc=(0, 0, 1.14), vary=0.04)
    return model("crate", b.obj("crate"))


# ---------------------------------------------------------------- hinder och bana

def barrel():
    """Spärrtunna: stor ståltunna med gula och svarta varningsränder. Skjuts sönder."""
    b = B(21)
    b.add("cyl", "#3a4a5c", seg=16, r1=1.05, depth=2.2, vary=0.04)
    for z in (0.12, 1.98):
        b.add("cyl", "#5d6b7a", seg=16, r1=1.1, depth=0.12, loc=(0, 0, z - 0.06), vary=0.03)
    for i in range(6):  # varningsband
        z = 0.75 + (i % 2) * 0.0
    for k in range(16):
        ang = k * TAU / 16
        col = "#f2c230" if k % 2 == 0 else "#1e1f22"
        b.add("box", col, scale=(0.42, 0.04, 0.5), loc=(math.cos(ang) * 1.07, math.sin(ang) * 1.07, 1.1), rot=(0, 0.45, ang + math.pi / 2), vary=0.02)
    b.add("cyl", "#4a5a6c", seg=16, r1=0.98, depth=0.04, loc=(0, 0, 2.2), vary=0.03)
    b.add("cyl", "#2a3440", seg=8, r1=0.2, depth=0.08, loc=(0.45, 0.2, 2.22), vary=0.02)
    return model("barrel", b.obj("barrel"))


def gatepost():
    b = B(31)
    b.add("box", "#c9ced6", scale=(0.22, 0.22, 2.4), loc=(0, 0, 1.2), vary=0.04)
    b.add("box", "#8a9099", scale=(0.34, 0.34, 0.16), loc=(0, 0, 0.08), vary=0.03)
    b.add("ico", "#f2f4f7", scale=0.16, loc=(0, 0, 2.46), vary=0.02)
    return model("gatepost", b.obj("gatepost"))


def railing():
    """Räcke längs vägkanten, 4 m långt (längs -Y)."""
    b = B(41)
    b.add("box", "#4a4f57", scale=(0.3, 4.0, 0.5), loc=(0, -2.0, 0.25), vary=0.04)
    for k in range(8):
        col = "#e8a21c" if k % 2 == 0 else "#22252a"
        b.add("box", col, scale=(0.02, 0.5, 0.18), loc=(-0.16, -0.25 - k * 0.5, 0.22), vary=0.02)
    for y in (-0.3, -3.7):
        b.add("box", "#6a707a", scale=(0.4, 0.4, 0.8), loc=(0, y, 0.4), vary=0.04)
    return model("railing", b.obj("railing"))


def tower(name, seed, w, d, h, col):
    """Skyskrapa i staden under vägen (fönsterrader, tak med detaljer)."""
    b = B(seed)
    r = b.rnd
    b.add("box", col, scale=(w, d, h), loc=(0, 0, h / 2), vary=0.04, top=mix(col, "#c8d6e8", 0.35))
    win = "#9fc0e0"
    floors = int(h / 3.2)
    for f in range(floors):
        z = 2.0 + f * 3.2
        b.add("box", win, scale=(w * 0.86, d + 0.04, 0.9), loc=(0, 0, z), vary=0.12)
        b.add("box", win, scale=(w + 0.04, d * 0.86, 0.9), loc=(0, 0, z), vary=0.12)
    b.add("box", mix(col, "#000000", 0.2), scale=(w * 0.6, d * 0.6, 2.0), loc=(0, 0, h + 1.0), vary=0.05)
    for k in range(r.randint(1, 3)):
        b.add("cyl", "#3a3f47", seg=4, r1=0.12, depth=r.uniform(3, 7), loc=(r.uniform(-w / 4, w / 4), r.uniform(-d / 4, d / 4), h + 2.0), vary=0.03)
    return model(name, b.obj(name))


def finish():
    """Målportalen: båge med rutigt band och flaggor."""
    b = B(51)
    for x in (-5.4, 5.4):
        b.add("box", "#d8dde5", scale=(0.6, 0.6, 5.2), loc=(x, 0, 2.6), vary=0.03)
        b.add("cone", "#c0392b", seg=4, r1=0.5, r2=0.0, depth=0.8, loc=(x, 0, 5.2), vary=0.03)
        b.add("box", "#c0392b", scale=(0.04, 0.9, 0.55), loc=(x, -0.5, 5.6), vary=0.02)
    for k in range(18):
        col = "#f4f4f4" if k % 2 == 0 else "#1c1c1f"
        for row in (0, 1):
            c2 = col if row == 0 else ("#1c1c1f" if col == "#f4f4f4" else "#f4f4f4")
            b.add("box", c2, scale=(0.6, 0.3, 0.42), loc=(-5.1 + k * 0.6, 0, 4.35 + row * 0.42), vary=0.01)
    return model("finish", b.obj("finish"))


def boss():
    """Bossen: en jättelik röd krigare med sköld och klubba (delar: kropp, armar)."""
    red, dark, metal, skin = "#c23b2e", "#6e1f18", "#8d949e", "#e0a07c"
    parts = []
    b = B(61)
    for x in (-0.32, 0.32):
        b.add("box", dark, scale=(0.4, 0.45, 0.9), loc=(x, 0, 0.45), vary=0.05)
        b.add("box", "#2a2420", scale=(0.44, 0.6, 0.2), loc=(x, -0.06, 0.1), vary=0.04)
    b.add("box", red, scale=(1.3, 0.85, 1.1), loc=(0, 0, 1.45), taper=1.1, vary=0.05)
    b.add("box", metal, scale=(1.2, 0.2, 0.7), loc=(0, -0.42, 1.55), vary=0.04)  # bröstplåt
    b.add("box", dark, scale=(1.34, 0.9, 0.16), loc=(0, 0, 0.95), vary=0.04)
    b.add("ico", skin, scale=(0.42, 0.4, 0.42), loc=(0, -0.05, 2.35), sub=2, vary=0.03)
    b.add("ico", metal, scale=(0.48, 0.48, 0.34), loc=(0, 0.0, 2.52), sub=2, vary=0.04)  # hjälm
    for x in (-1, 1):
        b.add("cone", "#efe6d0", seg=5, r1=0.11, r2=0.0, depth=0.5, loc=(x * 0.42, 0.0, 2.65), rot=(0, x * 0.9, 0), vary=0.03)  # horn
        b.add("box", "#ffdd55", scale=(0.1, 0.03, 0.06), loc=(x * 0.14, -0.4, 2.36), vary=0)  # ögon
    b.add("box", "#2a1a18", scale=(0.3, 0.04, 0.06), loc=(0, -0.41, 2.18), vary=0)
    parts.append(b.obj("body", (0, 0, 0)))
    for side, x in (("L", 0.82), ("R", -0.82)):
        b = B(62)
        b.add("box", red, scale=(0.36, 0.36, 0.9), loc=(0, 0, -0.4), vary=0.05)
        b.add("ico", skin, scale=0.22, loc=(0, -0.05, -0.92), vary=0.03)
        if side == "L":  # rund sköld
            b.add("cyl", metal, seg=10, r1=0.62, depth=0.12, loc=(0.2, -0.3, -0.6), rot=(math.pi / 2, 0, 0.2), vary=0.04)
            b.add("cyl", "#c9a227", seg=10, r1=0.2, depth=0.16, loc=(0.2, -0.33, -0.6), rot=(math.pi / 2, 0, 0.2), vary=0.03)
        else:  # klubba
            b.add("cyl", "#5c3b24", seg=6, r1=0.07, depth=1.3, loc=(0, -0.1, -1.0), rot=(-0.6, 0, 0), vary=0.05)
            b.add("ico", "#4a4f57", scale=(0.28, 0.28, 0.4), loc=(0, -0.65, -0.25), vary=0.05)
        parts.append(b.obj("arm" + side, (x, 0, 1.9)))
    return model("boss", parts)


def bigboss():
    """Den stora bossen (bana 25, 50, 75): krigsherre i svart och guld med horn, mantel och en jättehammare."""
    blk, gold, red, skin = "#2a2a31", "#d9a93a", "#9e2a22", "#c98a6a"
    parts = []
    b = B(81)
    for x in (-0.38, 0.38):
        b.add("box", blk, scale=(0.5, 0.55, 1.0), loc=(x, 0, 0.5), vary=0.05)
        b.add("box", gold, scale=(0.54, 0.7, 0.22), loc=(x, -0.06, 0.12), vary=0.04)
        b.add("box", gold, scale=(0.52, 0.1, 0.3), loc=(x, -0.3, 0.75), vary=0.04)  # knäskydd
    b.add("box", blk, scale=(1.6, 1.0, 1.3), loc=(0, 0, 1.6), taper=1.15, vary=0.05)
    b.add("box", gold, scale=(1.3, 0.22, 0.9), loc=(0, -0.5, 1.7), vary=0.04)  # bröstplåt
    b.add("ico", red, scale=(0.22, 0.05, 0.22), loc=(0, -0.62, 1.75), vary=0.03)  # sten i plåten
    b.add("box", gold, scale=(1.66, 1.06, 0.18), loc=(0, 0, 1.0), vary=0.04)
    b.add("box", red, scale=(1.5, 0.12, 1.9), loc=(0, 0.55, 1.2), taper=1.2, vary=0.05)  # mantel
    b.add("ico", skin, scale=(0.46, 0.44, 0.46), loc=(0, -0.05, 2.65), sub=2, vary=0.03)
    b.add("ico", blk, scale=(0.56, 0.56, 0.4), loc=(0, 0.0, 2.85), sub=2, vary=0.04)  # hjälm
    b.add("box", gold, scale=(0.08, 0.5, 0.5), loc=(0, -0.05, 3.1), vary=0.03)  # kam
    for x in (-1, 1):
        b.add("cone", gold, seg=6, r1=0.14, r2=0.0, depth=0.9, loc=(x * 0.5, 0.0, 2.95), rot=(0, x * 1.0, 0), vary=0.03)  # horn
        b.add("box", "#ff3b2a", scale=(0.12, 0.03, 0.07), loc=(x * 0.16, -0.45, 2.66), vary=0)  # ögon
        b.add("cone", gold, seg=5, r1=0.2, r2=0.0, depth=0.5, loc=(x * 0.95, 0, 2.35), rot=(0, x * 0.5, 0), vary=0.03)  # axelpiggar
    b.add("box", "#1a1414", scale=(0.34, 0.04, 0.06), loc=(0, -0.46, 2.45), vary=0)
    parts.append(b.obj("body", (0, 0, 0)))
    for side, x in (("L", 1.0), ("R", -1.0)):
        b = B(82)
        b.add("ico", gold, scale=(0.45, 0.45, 0.35), loc=(0, 0, 0.1), sub=1, vary=0.04)  # axelskydd
        b.add("box", blk, scale=(0.42, 0.42, 1.0), loc=(0, 0, -0.45), vary=0.05)
        b.add("box", gold, scale=(0.46, 0.46, 0.25), loc=(0, 0, -0.8), vary=0.04)
        b.add("ico", skin, scale=0.26, loc=(0, -0.05, -1.05), vary=0.03)
        if side == "R":  # jättehammaren
            b.add("cyl", "#5c3b24", seg=6, r1=0.08, depth=1.9, loc=(0, -0.15, -1.25), rot=(-0.6, 0, 0), vary=0.05)
            b.add("box", "#4a4f57", scale=(0.9, 0.6, 0.6), loc=(0, -1.0, 0.05), rot=(-0.6, 0, 0), vary=0.05)
            b.add("box", gold, scale=(0.94, 0.12, 0.64), loc=(0, -1.0, 0.05), rot=(-0.6, 0, 0), vary=0.03)
        else:
            b.add("box", gold, scale=(0.9, 0.12, 1.1), loc=(0.15, -0.35, -0.75), rot=(0, 0, 0.15), vary=0.04)  # sköld
            b.add("ico", red, scale=(0.22, 0.08, 0.22), loc=(0.15, -0.43, -0.75), vary=0.03)
        parts.append(b.obj("arm" + side, (x, 0, 2.15)))
    return model("bigboss", parts)


def megaboss():
    """Megabossen på bana 100: en jättelik stridsrobot med raketkapslar på axlarna, kanon och klo."""
    st, dk, red, glow = "#8d949e", "#3a3f47", "#c23b2e", "#3ff0ff"
    parts = []
    b = B(91)
    for x in (-0.55, 0.55):  # ben med fötter
        b.add("box", dk, scale=(0.55, 0.6, 1.1), loc=(x, 0, 0.75), vary=0.04)
        b.add("box", st, scale=(0.8, 1.1, 0.35), loc=(x, -0.1, 0.17), vary=0.04)
        b.add("cyl", red, seg=8, r1=0.3, depth=0.62, loc=(x - 0.31, 0, 1.2), rot=(0, math.pi / 2, 0), vary=0.03)  # knäled
    b.add("box", st, scale=(1.9, 1.2, 1.5), loc=(0, 0, 2.2), taper=1.1, vary=0.04)
    b.add("box", dk, scale=(1.5, 0.15, 0.9), loc=(0, -0.62, 2.25), vary=0.04)
    b.add("cyl", glow, seg=10, r1=0.3, depth=0.1, loc=(0, -0.7, 2.25), rot=(math.pi / 2, 0, 0), center=True, vary=0.02)  # reaktor
    b.add("box", red, scale=(2.0, 1.25, 0.2), loc=(0, 0, 1.45), vary=0.04)
    b.add("box", st, scale=(0.9, 0.8, 0.6), loc=(0, -0.05, 3.25), taper=0.85, vary=0.04)  # huvud
    b.add("box", glow, scale=(0.7, 0.06, 0.12), loc=(0, -0.45, 3.3), vary=0)  # visir
    b.add("cyl", dk, seg=4, r1=0.04, depth=0.8, loc=(0.3, 0.1, 3.5), vary=0.03)  # antenn
    for x in (-1, 1):  # raketkapslar
        b.add("box", dk, scale=(0.7, 0.9, 0.6), loc=(x * 0.95, 0.1, 3.15), vary=0.04)
        for i in range(2):
            for j in range(2):
                b.add("cyl", red, seg=6, r1=0.1, depth=0.1, loc=(x * 0.95 + (i - 0.5) * 0.3, -0.36, 3.05 + (j - 0.5) * 0.26), rot=(math.pi / 2, 0, 0), center=True, vary=0.02)
    parts.append(b.obj("body", (0, 0, 0)))
    for side, x in (("L", 1.3), ("R", -1.3)):
        b = B(92)
        b.add("ico", red, scale=(0.5, 0.5, 0.45), loc=(0, 0, 0.1), sub=1, vary=0.04)
        b.add("box", dk, scale=(0.45, 0.45, 1.1), loc=(0, 0, -0.5), vary=0.05)
        b.add("box", st, scale=(0.6, 0.6, 0.6), loc=(0, 0, -1.2), vary=0.04)
        if side == "R":  # kanon
            b.add("cyl", dk, seg=10, r1=0.26, depth=1.3, loc=(0, -0.65, -1.2), rot=(math.pi / 2, 0, 0), center=True, vary=0.03)
            b.add("cyl", glow, seg=10, r1=0.16, depth=0.06, loc=(0, -1.32, -1.2), rot=(math.pi / 2, 0, 0), center=True, vary=0)
        else:  # klo
            for k in (-1, 0, 1):
                b.add("cone", st, seg=4, r1=0.12, r2=0.0, depth=0.7, loc=(k * 0.2, -0.2, -1.5), rot=(0.5, 0, 0), vary=0.03)
        parts.append(b.obj("arm" + side, (x, 0, 2.6)))
    return model("megaboss", parts)


# ---------------------------------------------------------------- platserna: en uppsättning saker per bana

def cactus(name, seed):
    b = B(seed); r = b.rnd
    g, g2 = "#4f8a3c", "#3f7430"
    h = r.uniform(2.4, 3.4)
    b.add("cyl", g, seg=8, r1=0.32, r2=0.28, depth=h, vary=0.06, top=g2)
    b.add("ico", g, scale=(0.28, 0.28, 0.2), loc=(0, 0, h), vary=0.05)
    for side in (-1, 1):
        if r.random() < 0.85:
            z = r.uniform(1.0, h - 0.8)
            b.add("cyl", g2, seg=8, r1=0.18, depth=0.55, loc=(side * 0.3, 0, z), rot=(0, side * math.pi / 2, 0), vary=0.05)
            b.add("cyl", g, seg=8, r1=0.18, depth=r.uniform(0.6, 1.1), loc=(side * 0.8, 0, z - 0.1), vary=0.05)
            b.add("ico", g, scale=0.17, loc=(side * 0.8, 0, z + 0.95), vary=0.04)
    for k in range(3):
        b.add("ico", "#f28fb0", scale=0.08, loc=(r.uniform(-0.15, 0.15), r.uniform(-0.15, 0.15), h + 0.17), vary=0.05)
    return model(name, b.obj(name))


def rock(name, seed, col, top=None, sx=1.6, sz=1.0):
    b = B(seed)
    b.add("ico", col, scale=(sx, sx * 0.8, sz), loc=(0, 0, sz * 0.45), sub=1, jitter=0.18 * sx, vary=0.08, top=top)
    b.add("ico", col, scale=(sx * 0.55, sx * 0.5, sz * 0.6), loc=(sx * 0.7, sx * 0.2, sz * 0.25), sub=1, jitter=0.1 * sx, vary=0.08, top=top)
    return model(name, b.obj(name))


def dune():
    b = B(401)
    b.add("ico", "#e6c68a", scale=(9, 5, 2.6), sub=2, jitter=0.25, vary=0.04, top="#f1d8a4")
    return model("dune", b.obj("dune"))


def mesa():
    b = B(402)
    layers = ["#b5603a", "#c9774a", "#a8532f", "#d08a5a", "#b9673e"]
    for i, c in enumerate(layers):
        w = 14 - i * 1.2
        b.add("cyl", c, seg=9, r1=w, r2=w - 0.8, depth=3.0, loc=(0, 0, i * 3.0), jitter=0.5, vary=0.05)
    return model("mesa", b.obj("mesa"))


def pine_snow(name, seed):
    b = B(seed); r = b.rnd
    h = r.uniform(4.5, 7)
    b.add("cyl", "#5b4030", seg=6, r1=0.22, depth=1.2, vary=0.05)
    for i in range(4):
        z = 0.9 + i * h * 0.21
        rr = (1.7 - i * 0.36) * h / 6
        b.add("cone", "#2f5a43", seg=8, r1=rr, r2=rr * 0.25, depth=h * 0.3, loc=(0, 0, z), vary=0.06, top="#eef4fa")
    b.add("cone", "#f4f8fc", seg=8, r1=0.32 * h / 6, depth=0.6, loc=(0, 0, 0.9 + 3 * h * 0.21 + h * 0.25), vary=0.03)
    return model(name, b.obj(name))


def mountain(name, seed, col, top):
    b = B(seed)
    b.add("cone", col, seg=9, r1=26, r2=1.5, depth=34, jitter=2.0, vary=0.06, top=top)
    b.add("cone", col, seg=7, r1=16, r2=1.0, depth=22, loc=(14, 8, 0), jitter=1.4, vary=0.06, top=top)
    return model(name, b.obj(name))


def snowbank():
    """Snövall längs vägkanten, 4 m lång (längs -Y)."""
    b = B(411)
    for k in range(4):
        b.add("ico", "#f4f8fc", scale=(0.55, 0.75, 0.45), loc=(0, -0.5 - k * 1.0, 0.12), sub=1, jitter=0.06, vary=0.03)
    return model("rail_snow", b.obj("rail_snow"))


def stone_rail(name, col, seed):
    b = B(seed)
    for k in range(2):
        b.add("box", col, scale=(0.5, 1.8, 0.6), loc=(0, -1.0 - k * 2.0, 0.3), taper=0.9, vary=0.07)
    return model(name, b.obj(name))


def wood_rail():
    b = B(412)
    for y in (-0.2, -2.2):
        b.add("box", "#6b4a2b", scale=(0.18, 0.18, 1.0), loc=(0, y, 0.5), vary=0.06)
    for z in (0.45, 0.85):
        b.add("box", "#8a6038", scale=(0.1, 4.0, 0.12), loc=(0, -2.0, z), vary=0.06)
    return model("rail_wood", b.obj("rail_wood"))


def bridge_rail():
    b = B(413)
    b.add("box", "#e9edf2", scale=(0.25, 4.0, 0.12), loc=(0, -2.0, 0.95), vary=0.03)
    b.add("box", "#d6dbe2", scale=(0.3, 4.0, 0.3), loc=(0, -2.0, 0.15), vary=0.03)
    for k in range(5):
        b.add("box", "#c3c9d1", scale=(0.08, 0.08, 0.8), loc=(0, -0.4 - k * 0.8, 0.55), vary=0.03)
    return model("rail_bridge", b.obj("rail_bridge"))


def palm(name, seed, b=None, at=(0, 0, 0)):
    own = b is None
    if own:
        b = B(seed)
    r = b.rnd
    x, y, z = at
    h = r.uniform(4.5, 6.5)
    bend = r.uniform(0.4, 1.0)
    n = 6
    for i in range(n):
        t = i / n
        b.add("cyl", "#9b7a52" if i % 2 else "#86663f", seg=7, r1=0.24 - t * 0.08, depth=h / n + 0.05,
              loc=(x + bend * t * t, y, z + t * h), rot=(0, bend * 0.25 * t, 0), vary=0.05)
    tx, tz = x + bend, z + h
    for k in range(7):
        a = k * TAU / 7 + r.uniform(-0.2, 0.2)
        L = r.uniform(1.8, 2.4)
        b.add("box", "#3f8f3a", scale=(L, 0.5, 0.06), loc=(tx + math.cos(a) * L * 0.45, y + math.sin(a) * L * 0.45, tz - 0.35),
              rot=(0, 0.45, a), vary=0.08, top="#5cae46")
    b.add("ico", "#6b4a2b", scale=0.22, loc=(tx, y, tz - 0.2), vary=0.05)
    if own:
        return model(name, b.obj(name))


def bush(name, seed, col):
    b = B(seed); r = b.rnd
    for k in range(4):
        b.add("ico", col, scale=r.uniform(0.6, 1.0), loc=(r.uniform(-0.7, 0.7), r.uniform(-0.7, 0.7), 0.5), sub=1, jitter=0.08, vary=0.1)
    return model(name, b.obj(name))


def jungle_tree(name, seed):
    b = B(seed); r = b.rnd
    h = r.uniform(7, 10)
    b.add("cyl", "#5a4230", seg=8, r1=0.6, r2=0.4, depth=h, vary=0.06)
    for k in range(4):  # stödrötter
        a = k * TAU / 4 + 0.4
        b.add("box", "#4d3828", scale=(0.25, 1.3, 1.4), loc=(math.cos(a) * 0.6, math.sin(a) * 0.6, 0.6), rot=(0, 0, a + math.pi / 2), vary=0.05)
    for k in range(6):
        b.add("ico", r.choice(["#2f6b2c", "#3a7d33", "#265a26"]), scale=(r.uniform(2.0, 3.0), r.uniform(2.0, 3.0), r.uniform(1.2, 1.7)),
              loc=(r.uniform(-1.8, 1.8), r.uniform(-1.8, 1.8), h + r.uniform(-0.6, 1.0)), sub=1, jitter=0.2, vary=0.08)
    for k in range(4):  # lianer
        b.add("box", "#3f7a2e", scale=(0.06, 0.06, r.uniform(2, 4)), loc=(r.uniform(-1.8, 1.8), r.uniform(-1.8, 1.8), h - 2), vary=0.08)
    return model(name, b.obj(name))


def lava_rock(name, seed):
    b = B(seed); r = b.rnd
    b.add("ico", "#2a2526", scale=(1.6, 1.3, 1.2), loc=(0, 0, 0.5), sub=1, jitter=0.3, vary=0.1)
    for k in range(4):
        b.add("box", "#ff7a1a", scale=(0.12, r.uniform(0.6, 1.2), 0.05), loc=(r.uniform(-0.8, 0.8), r.uniform(-0.6, 0.6), r.uniform(0.9, 1.4)),
              rot=(r.uniform(-0.4, 0.4), 0, r.uniform(0, 3)), vary=0.05)
    return model(name, b.obj(name))


def volcano():
    b = B(421)
    b.add("cone", "#3a2c28", r1=40, r2=9, depth=36, seg=12, jitter=2.0, vary=0.08, top="#55403a")
    b.add("cyl", "#ff6a14", seg=12, r1=8.2, depth=0.6, loc=(0, 0, 35.8), vary=0.05)
    for k in range(5):
        a = k * TAU / 5 + 0.3
        b.add("box", "#ff8a24", scale=(1.2, 2.0, 24), loc=(math.cos(a) * 17, math.sin(a) * 17, 17), rot=(math.sin(a) * 0.55, -math.cos(a) * 0.55, 0), vary=0.08)
    return model("volcano", b.obj("volcano"))


def island():
    b = B(431)
    b.add("ico", "#e9d29a", scale=(6, 4.5, 1.4), sub=2, jitter=0.2, vary=0.04)
    b.add("ico", "#4f9a45", scale=(3.6, 2.8, 1.6), loc=(0.5, 0, 0.6), sub=1, jitter=0.2, vary=0.08)
    palm(None, 0, b=b, at=(-1.2, 0.6, 1.2))
    palm(None, 0, b=b, at=(1.5, -0.8, 1.4))
    return model("island", b.obj("island"))


def lighthouse():
    b = B(432)
    b.add("ico", "#7d7f84", scale=(3.2, 3.2, 1.2), sub=1, jitter=0.25, vary=0.08)
    for i in range(5):
        b.add("cyl", "#f2f2f2" if i % 2 == 0 else "#c9302c", seg=12, r1=1.2 - i * 0.1, r2=1.1 - i * 0.1, depth=2.0, loc=(0, 0, 0.8 + i * 2.0), vary=0.03)
    b.add("cyl", "#ffe68a", seg=12, r1=0.75, depth=1.0, loc=(0, 0, 10.8), vary=0.02)
    b.add("cone", "#c9302c", seg=12, r1=0.95, depth=0.9, loc=(0, 0, 11.8), vary=0.03)
    return model("lighthouse", b.obj("lighthouse"))


def boat():
    b = B(433)
    b.add("box", "#f2f2f2", scale=(1.3, 4.2, 0.8), loc=(0, 0, 0.3), taper=1.15, vary=0.03)
    b.add("box", "#2f6fb0", scale=(1.34, 4.24, 0.18), loc=(0, 0, 0.1), vary=0.03)
    b.add("cyl", "#8a6038", seg=6, r1=0.07, depth=4.5, loc=(0, 0.3, 0.7), vary=0.03)
    b.poly([(0, 0.3, 1.0), (0, 0.3, 5.0), (0, -1.6, 1.1)], [(0, 1, 2)], "#fbf7ee")
    b.poly([(0, 0.3, 1.0), (0, -1.6, 1.1), (0, 0.3, 5.0)], [(0, 1, 2)], "#fbf7ee")
    return model("boat", b.obj("boat"))


# ---------------------------------------------------------------- värld 2 (1.2): Kristallgrottan och Molnriket

def crystal(name, seed, cols):
    """Kristallkluster: sexkantiga stavar som pekar uppåt och lite utåt."""
    b = B(seed); r = b.rnd
    b.add("ico", "#3a2f4a", scale=(1.3, 1.1, 0.5), loc=(0, 0, 0.15), sub=1, jitter=0.15, vary=0.08)
    for k in range(r.randint(5, 7)):
        c = r.choice(cols)
        h = r.uniform(1.6, 4.2)
        a = r.uniform(0, TAU)
        tilt = r.uniform(0.0, 0.45)
        x, y = math.cos(a) * r.uniform(0, 0.7), math.sin(a) * r.uniform(0, 0.7)
        rot = (math.sin(a) * tilt, -math.cos(a) * tilt, r.uniform(0, 1))
        rr = r.uniform(0.22, 0.42)
        b.add("cyl", c, seg=6, r1=rr, r2=rr * 0.9, depth=h, loc=(x, y, 0.1), rot=rot, vary=0.06, top=mix(c, "#ffffff", 0.4))
        b.add("cone", mix(c, "#ffffff", 0.3), seg=6, r1=rr * 0.9, r2=0.0, depth=rr * 1.6, loc=(x + math.sin(a) * tilt * h * 0.0, y, 0.1 + h * math.cos(tilt)), rot=rot, vary=0.04)
    return model(name, b.obj(name))


def stalagmite():
    b = B(481); r = b.rnd
    for k in range(3):
        h = r.uniform(3, 7)
        b.add("cone", "#4a4058", seg=7, r1=r.uniform(0.6, 1.1), r2=0.05, depth=h, loc=(r.uniform(-0.8, 0.8), r.uniform(-0.8, 0.8), 0), jitter=0.12, vary=0.07, top="#6a5a80")
    return model("stalagmite", b.obj("stalagmite"))


def crystal_rail():
    b = B(482)
    b.add("box", "#3a3346", scale=(0.4, 4.0, 0.4), loc=(0, -2.0, 0.2), vary=0.05)
    for k in range(4):
        c = "#b07cff" if k % 2 == 0 else "#3ff0ff"
        b.add("cyl", c, seg=6, r1=0.12, r2=0.0, depth=0.6, loc=(0, -0.5 - k * 1.0, 0.35), vary=0.04)
    return model("rail_crystal", b.obj("rail_crystal"))


def cloud(name, seed):
    b = B(seed); r = b.rnd
    for k in range(6):
        b.add("ico", "#ffffff", scale=(r.uniform(3, 6), r.uniform(2.5, 4.5), r.uniform(1.6, 2.6)), loc=(r.uniform(-6, 6), r.uniform(-3, 3), r.uniform(-0.5, 1.2)),
              sub=1, jitter=0.25, vary=0.04, top="#ffffff")
    return model(name, b.obj(name))


def sky_island():
    b = B(491)
    b.add("cone", "#8a6a4a", seg=8, r1=5.0, r2=0.4, depth=6.0, loc=(0, 0, -6.0), rot=(math.pi, 0, 0), jitter=0.4, vary=0.08)
    b.add("cyl", "#5cae46", seg=8, r1=5.1, depth=0.6, loc=(0, 0, -0.3), jitter=0.3, vary=0.06, top="#7ac85a")
    bush_at = [(-1.5, 1.0), (2.0, -1.2), (0.5, 2.2)]
    for x, y in bush_at:
        b.add("ico", "#3f8a37", scale=1.1, loc=(x, y, 0.8), sub=1, jitter=0.1, vary=0.08)
    b.add("cyl", "#6b4a2b", seg=6, r1=0.25, depth=2.4, loc=(0.2, -0.3, 0.2), vary=0.05)
    b.add("ico", "#4f9a45", scale=(1.8, 1.8, 1.4), loc=(0.2, -0.3, 3.0), sub=1, jitter=0.15, vary=0.08)
    return model("sky_island", b.obj("sky_island"))


def airship():
    b = B(492)
    b.add("ico", "#e8b31f", scale=(2.0, 6.0, 2.0), loc=(0, 0, 4.0), sub=2, vary=0.03, top="#f2c94a")
    for y in (-2.0, 0.0, 2.0):
        b.add("cyl", "#9a6f10", seg=12, r1=2.02, depth=0.2, loc=(0, y, 4.0), rot=(math.pi / 2, 0, 0), center=True, vary=0.02)
    b.add("box", "#6b4a2b", scale=(1.0, 2.4, 0.7), loc=(0, 0, 1.4), vary=0.04)
    for x in (-0.4, 0.4):
        b.add("cyl", "#3a2c20", seg=4, r1=0.04, depth=1.4, loc=(x, 0, 1.8), vary=0)
    b.add("box", "#c23b2e", scale=(0.1, 1.4, 1.6), loc=(0, 5.6, 4.0), vary=0.03)  # roder
    b.add("box", "#c23b2e", scale=(1.6, 1.4, 0.1), loc=(0, 5.6, 4.0), vary=0.03)
    return model("airship", b.obj("airship"))


def gold_rail():
    b = B(493)
    b.add("box", "#f2f4f7", scale=(0.25, 4.0, 0.14), loc=(0, -2.0, 0.95), vary=0.03)
    for k in range(5):
        b.add("cyl", "#e8b31f", seg=8, r1=0.07, depth=0.85, loc=(0, -0.4 - k * 0.8, 0.05), vary=0.03)
        b.add("ico", "#f2c94a", scale=0.11, loc=(0, -0.4 - k * 0.8, 0.95), vary=0.02)
    b.add("box", "#e9edf2", scale=(0.3, 4.0, 0.25), loc=(0, -2.0, 0.12), vary=0.03)
    return model("rail_gold", b.obj("rail_gold"))


def world2_guns():
    # Plasmakanon: violett kolv med glödande spole och klot i mynningen
    b = B(306)
    b.add("box", "#3a3346", scale=(0.1, 0.42, 0.12), loc=(0.03, -0.3, 0.45), vary=0.03)
    for k in range(3):
        b.add("cyl", "#b07cff", seg=10, r1=0.07, depth=0.04, loc=(0.03, -0.42 - k * 0.07, 0.46), rot=R90, center=True, vary=0.02)
    b.add("cyl", "#5a4a70", seg=10, r1=0.045, depth=0.28, loc=(0.03, -0.62, 0.46), rot=R90, center=True, vary=0.02)
    b.add("ico", "#e0b0ff", scale=0.075, loc=(0.03, -0.78, 0.46), vary=0.02)
    b.add("box", "#3a3346", scale=(0.05, 0.08, 0.14), loc=(0.03, -0.2, 0.36), vary=0.03)
    model("gun_plasma", b.obj("gun_plasma"))
    # Blixtkastare: koppar och glas med två gaffelspetsar
    b = B(307)
    b.add("box", "#b8733a", scale=(0.09, 0.36, 0.1), loc=(0.03, -0.28, 0.45), vary=0.04)
    b.add("cyl", "#cfe8ff", seg=8, r1=0.06, depth=0.2, loc=(0.03, -0.44, 0.47), rot=R90, center=True, vary=0.02)
    for x in (-0.01, 0.07):
        b.add("cyl", "#d9a93a", seg=6, r1=0.016, depth=0.28, loc=(x, -0.62, 0.47), rot=R90, center=True, vary=0.02)
        b.add("ico", "#fff7a0", scale=0.035, loc=(x, -0.77, 0.47), vary=0)
    b.add("box", "#8a5228", scale=(0.05, 0.08, 0.14), loc=(0.03, -0.2, 0.36), vary=0.03)
    model("gun_blixt", b.obj("gun_blixt"))


def crystalboss():
    """Kristalljätten (bana 110 och 120): en golem av sten med kristaller på ryggen och kristallnävar."""
    st, dk, cr, cr2 = "#5a5068", "#3a3346", "#b07cff", "#3ff0ff"
    parts = []
    b = B(101)
    for x in (-0.4, 0.4):
        b.add("box", dk, scale=(0.5, 0.55, 0.9), loc=(x, 0, 0.45), vary=0.06)
    b.add("ico", st, scale=(1.0, 0.75, 0.85), loc=(0, 0, 1.55), sub=1, jitter=0.08, vary=0.07)
    b.add("ico", cr2, scale=(0.18, 0.06, 0.18), loc=(0, -0.72, 1.6), vary=0.03)  # hjärtat
    for k in range(5):
        a = -0.9 + k * 0.45
        b.add("cyl", cr if k % 2 == 0 else cr2, seg=6, r1=0.16, r2=0.0, depth=0.9 + (k % 2) * 0.4, loc=(math.sin(a) * 0.6, 0.5, 2.0), rot=(-0.5, a * 0.6, 0), vary=0.04)
    b.add("ico", st, scale=(0.42, 0.38, 0.36), loc=(0, -0.1, 2.5), sub=1, jitter=0.05, vary=0.05)
    for x in (-1, 1):
        b.add("box", cr2, scale=(0.12, 0.04, 0.06), loc=(x * 0.14, -0.44, 2.52), vary=0)  # ögon
    b.add("cyl", cr, seg=6, r1=0.1, r2=0.0, depth=0.5, loc=(0, -0.05, 2.8), vary=0.03)
    parts.append(b.obj("body", (0, 0, 0)))
    for side, x in (("L", 0.95), ("R", -0.95)):
        b = B(102)
        b.add("ico", st, scale=(0.4, 0.4, 0.36), loc=(0, 0, 0.05), sub=1, vary=0.05)
        b.add("box", dk, scale=(0.36, 0.36, 0.8), loc=(0, 0, -0.45), vary=0.06)
        b.add("ico", cr if side == "R" else cr2, scale=(0.42, 0.42, 0.42), loc=(0, -0.05, -1.0), sub=0, vary=0.04)  # kristallnäve
        parts.append(b.obj("arm" + side, (x, 0, 2.0)))
    return model("crystalboss", parts)


def titan():
    """Titanen (bana 130): världens slutboss, en jätte i vit sten och guld med en strålkrona och ett svärd."""
    st, dk, gold, glow = "#e9e4d6", "#8a8270", "#e8b31f", "#ffd84a"
    parts = []
    b = B(111)
    for x in (-0.5, 0.5):
        b.add("box", dk, scale=(0.55, 0.6, 1.1), loc=(x, 0, 0.55), vary=0.04)
        b.add("box", gold, scale=(0.6, 0.75, 0.25), loc=(x, -0.06, 0.14), vary=0.03)
    b.add("box", gold, scale=(1.5, 0.95, 0.4), loc=(0, 0, 1.15), vary=0.03)  # bälte
    b.add("box", st, scale=(1.8, 1.05, 1.4), loc=(0, 0, 1.95), taper=1.2, vary=0.04)
    b.add("box", gold, scale=(1.2, 0.15, 0.9), loc=(0, -0.55, 2.0), vary=0.03)
    b.add("ico", glow, scale=(0.22, 0.06, 0.22), loc=(0, -0.64, 2.05), vary=0.02)
    for x in (-1, 1):
        b.add("box", gold, scale=(0.6, 0.9, 0.3), loc=(x * 1.05, 0, 2.65), rot=(0, x * 0.25, 0), vary=0.03)  # axlar
    b.add("ico", st, scale=(0.5, 0.48, 0.52), loc=(0, -0.05, 3.1), sub=2, vary=0.03)
    for x in (-1, 1):
        b.add("box", glow, scale=(0.12, 0.03, 0.06), loc=(x * 0.16, -0.48, 3.12), vary=0)
    for k in range(7):  # strålkronan
        a = -1.2 + k * 0.4
        b.add("cone", gold, seg=4, r1=0.09, r2=0.0, depth=0.7, loc=(math.sin(a) * 0.45, 0.05, 3.45 + math.cos(a) * 0.2), rot=(0, a, 0), vary=0.02)
    b.add("box", "#c23b2e", scale=(1.6, 0.1, 2.2), loc=(0, 0.6, 1.6), taper=1.25, vary=0.04)  # mantel
    parts.append(b.obj("body", (0, 0, 0)))
    for side, x in (("L", 1.35), ("R", -1.35)):
        b = B(112)
        b.add("box", st, scale=(0.45, 0.45, 1.1), loc=(0, 0, -0.5), vary=0.04)
        b.add("box", gold, scale=(0.5, 0.5, 0.25), loc=(0, 0, -0.95), vary=0.03)
        b.add("ico", st, scale=0.28, loc=(0, -0.05, -1.2), vary=0.03)
        if side == "R":  # svärdet
            b.add("box", "#cfd6e0", scale=(0.16, 2.4, 0.06), loc=(0, -1.4, -1.25), vary=0.02)
            b.add("box", gold, scale=(0.6, 0.12, 0.12), loc=(0, -0.2, -1.25), vary=0.02)
        else:  # sköld med sol
            b.add("cyl", gold, seg=12, r1=0.7, depth=0.12, loc=(0.2, -0.35, -0.8), rot=(math.pi / 2, 0, 0.2), vary=0.03)
            b.add("cyl", glow, seg=12, r1=0.28, depth=0.16, loc=(0.2, -0.38, -0.8), rot=(math.pi / 2, 0, 0.2), vary=0.02)
        parts.append(b.obj("arm" + side, (x, 0, 2.7)))
    return model("titan", parts)


def world2():
    crystal("crystal_a", 483, ["#b07cff", "#8a5cff"]); crystal("crystal_b", 484, ["#3ff0ff", "#7ab8ff", "#b07cff"])
    stalagmite(); crystal_rail()
    cloud("cloud", 494); sky_island(); airship(); gold_rail()
    world2_guns(); crystalboss(); titan()


def all_props():
    cactus("cactus_a", 441); cactus("cactus_b", 442)
    rock("rock_desert", 443, "#c99a62", top="#e0b97f")
    dune(); mesa()
    stone_rail("rail_stone", "#d0a874", 444)
    pine_snow("pine_a", 451); pine_snow("pine_b", 452)
    rock("rock_snow", 453, "#7e858f", top="#f4f8fc")
    mountain("mountain", 454, "#6f7884", "#f4f8fc")
    snowbank()
    palm("palm", 461)
    bush("bush", 462, "#3f8a37")
    jungle_tree("jtree_a", 463); jungle_tree("jtree_b", 464)
    rock("rock_moss", 465, "#6d6f66", top="#4f8a3c")
    wood_rail()
    lava_rock("lava_rock", 471)
    volcano()
    stone_rail("rail_basalt", "#2f2b2c", 472)
    island(); lighthouse(); boat(); bridge_rail()


# ---------------------------------------------------------------- kör

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    soldier("soldier_blue", "#2f7fe0", "#1f4f8f", 11, gun_on=False)
    soldier("soldier_red", "#d8402f", "#8a2a20", 12)
    barrel()
    gatepost()
    railing()
    tower("tower_a", 71, 9, 9, 38, "#5a6b80")
    tower("tower_b", 72, 12, 8, 52, "#4d5d72")
    tower("tower_c", 73, 7, 7, 30, "#6b7a8c")
    finish()
    boss()
    bigboss()
    megaboss()
    guns()
    crate()
    all_props()
    world2()

    def tree(o):
        return [o] + [c for ch in o.children for c in tree(ch)]

    total = 0
    for root in MODELS:
        objs = tree(root)
        tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs if o.type == "MESH")
        total += tris
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = root
        bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, root.name + ".glb"), export_format="GLB", use_selection=True,
                                  export_yup=True, export_apply=False, export_materials="NONE", export_vertex_color="ACTIVE",
                                  export_active_vertex_color_when_no_material=True, export_normals=True,
                                  export_animations=False, export_cameras=False, export_lights=False)
        print(f"EXPORT {root.name}.glb TRIS {tris}")
    for i, root in enumerate(MODELS):
        root.location.x += (i % 8) * 12.0
        root.location.y += (i // 8) * 30.0
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "sifferkriget_models.blend"))
    print(f"EXPORT klart: {len(MODELS)} modeller, {total} trianglar totalt")


main()
