"""SIFFERKRIGET — bygger alla low poly-modeller i Blender och exporterar en GLB per modell.

    python tools/run_blender.py art/build_models.py

Färg per yta (attributet "Col"), inga texturer. Skugga (AO) bakas in i färgen, och alfa 0 = ytan lyser (js/gfx.js). Figurer tittar mot -Y i Blender (= +Z i spelet).
Hjälpfunktionerna (B, model, log_on …) ligger i art/_helpers.py.
"""
import os
import sys
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "_helpers.py"), encoding="utf-8").read())


# ---------------------------------------------------------------- soldater (ett nät var, ritas som instanser)
# Spelaren ser truppen bakifrån och uppifrån: hjälmens topp, ryggsäcken och axlarna får detaljerna.
# js/gfx.js färgar om de blå delarna (setSkin) och vrider benen (allt under 0,34 m, poseGeo): rör inte de måtten.

def soldier(name, main, dark, seed, gun_on=True):
    red = gun_on
    skin, boot, sula = "#f2c49c", "#3a3029", "#1d1a1c"
    pack, packd = ("#4a3a34", "#332824") if red else ("#80603e", "#5e4530")
    ljus = mix(main, "#ffffff", 0.35)
    b = B(seed)
    if not red:     # kanternas färg (cbox) räknas också till uniformen
        b.tagg = {main: 0.9, ljus: 0.9, mix(main, "#fff3dc", 0.2): 0.9, dark: 0.8}
    for x in (-0.095, 0.095):      # ben: byxa, knäskydd, känga med sula
        b.add("cyl", dark, seg=6, r1=0.07, r2=0.088, depth=0.27, loc=(x, 0, 0.09), vary=0.03)
        b.cbox(boot, (0.135, 0.2, 0.1), loc=(x, -0.025, 0.055), bev=0.025, vary=0.03)
        b.add("box", ljus if not red else "#5a4a44", scale=(0.1, 0.03, 0.07), loc=(x, -0.085, 0.24), vary=0.02)
    # kropp: jacka som smalnar mot midjan, bälte, västens fickor fram
    b.cbox(main, (0.33, 0.235, 0.27), loc=(0, 0, 0.485), bev=0.045, taper=1.1, vary=0.03)
    b.add("box", packd, scale=(0.335, 0.25, 0.05), loc=(0, 0, 0.365), vary=0.02)
    b.add("box", dark, scale=(0.27, 0.03, 0.13), loc=(0, -0.13, 0.49), vary=0.03)
    for x in (-0.075, 0.075):
        b.add("box", pack, scale=(0.09, 0.05, 0.075), loc=(x, -0.145, 0.45), vary=0.03)
    # ryggsäck med liggunderlag överst (det man ser mest)
    b.cbox(pack, (0.22, 0.12, 0.22), loc=(0, 0.165, 0.49), bev=0.035, vary=0.03)
    b.add("box", packd, scale=(0.2, 0.03, 0.09), loc=(0, 0.24, 0.45), vary=0.03)
    b.add("cyl", "#8a3a30" if red else "#cdb985", seg=6, r1=0.042, depth=0.26, loc=(0, 0.18, 0.635), rot=(0, math.pi / 2, 0), center=True, vary=0.03)
    # huvud och hjälm
    b.dome(skin, (0.165, 0.16, 0.17), loc=(0, -0.012, 0.765), sub=2, lo=-1, hi=0.3, vary=0.02)
    b.dome(main, (0.222, 0.232, 0.19), loc=(0, 0.012, 0.8), sub=2, lo=-0.12, vary=0.03, top=mix(main, "#ffffff", 0.16))
    b.add("cyl", dark, seg=12, r1=0.25, r2=0.225, depth=0.04, loc=(0, -0.004, 0.768), vary=0.03)
    if red:   # röda armén: taggkam på hjälmen och ilsken visir
        for k in range(3):
            b.add("cone", "#f2c94a", seg=4, r1=0.04, r2=0.0, depth=0.12, loc=(0, -0.1 + k * 0.11, 0.965 - abs(k - 1) * 0.025), rot=(0.35 * (1 - k), 0, 0), vary=0.03)
        b.add("box", "#241a1c", scale=(0.2, 0.03, 0.05), loc=(0, -0.158, 0.735), vary=0)
        for x in (-0.05, 0.05):
            b.lys(b.add("box", "#ffd23a", scale=(0.05, 0.02, 0.022), loc=(x, -0.172, 0.737), rot=(0, 0.35 if x < 0 else -0.35, 0), vary=0))
    else:     # blå: vit rand över hjälmen, skyddsglasögon uppe på hjälmen, runda ögon
        b.add("box", "#f4f1e6", scale=(0.05, 0.3, 0.02), loc=(0, 0.015, 0.978), vary=0.01)
        b.add("box", "#3b3532", scale=(0.25, 0.03, 0.055), loc=(0, -0.2, 0.845), rot=(-0.35, 0, 0), vary=0.02)
        for x in (-0.055, 0.055):
            b.add("box", "#ffd98a", scale=(0.075, 0.02, 0.04), loc=(x, -0.215, 0.846), rot=(-0.35, 0, 0), vary=0.02)
            b.add("box", "#221c20", scale=(0.034, 0.02, 0.055), loc=(x, -0.166, 0.725), vary=0)
    # armar: axelskydd, ärm och handske runt vapnet
    for x in (-1, 1):
        b.dome(ljus if not red else dark, (0.08, 0.09, 0.07), loc=(x * 0.195, 0, 0.6), sub=1, lo=-0.2, vary=0.03)
        b.add("box", main, scale=(0.095, 0.25, 0.095), loc=(x * 0.185, -0.1, 0.5), rot=(0.42, 0, -x * 0.28), vary=0.03)
        b.add("box", pack, scale=(0.075, 0.08, 0.08), loc=(x * 0.125, -0.235, 0.435), vary=0.03)
    if gun_on:
        gun_rifle(b)
    return model(name, b.obj(name, ao=0.3))


# ---------------------------------------------------------------- vapen (i soldatens ram: framåt = -Y, händerna vid y -0.24, z 0.42)

R90 = (math.pi / 2, 0, 0)


def tub(b, col, r, y0, y1, z=0.46, x=0.03, seg=8, r2=None, vary=0.02, glow=False):
    """Pipa längs siktlinjen, från y0 (bak) till y1 (fram)."""
    v = b.add("cyl", col, seg=seg, r1=r, r2=r2 or r, depth=y0 - y1, loc=(x, (y0 + y1) / 2, z), rot=R90, center=True, vary=vary)
    if glow:
        b.lys(v)
    return v


def gun_rifle(b):
    g, tr = "#3a3f48", "#8a5a34"
    b.cbox(g, (0.062, 0.3, 0.085), loc=(0.03, -0.3, 0.455), bev=0.014)
    b.add("box", tr, scale=(0.05, 0.17, 0.085), loc=(0.03, -0.09, 0.43), rot=(-0.12, 0, 0), vary=0.04)
    b.add("box", tr, scale=(0.07, 0.16, 0.05), loc=(0.03, -0.46, 0.435), vary=0.04)
    b.add("box", "#24262c", scale=(0.04, 0.07, 0.13), loc=(0.03, -0.32, 0.365), rot=(0.25, 0, 0), vary=0.03)
    tub(b, "#5b626d", 0.02, -0.5, -0.7, 0.468, seg=6)
    b.add("box", "#24262c", scale=(0.016, 0.03, 0.05), loc=(0.03, -0.62, 0.5), vary=0)


def grepp(b, col):
    b.add("box", col, scale=(0.05, 0.075, 0.14), loc=(0.03, -0.2, 0.375), rot=(-0.2, 0, 0), vary=0.03)
    b.add("box", col, scale=(0.055, 0.14, 0.09), loc=(0.03, -0.06, 0.44), vary=0.03)


def guns():
    b = B(301); gun_rifle(b); model("gun_gevar", b.obj("gun_gevar", ao=0.12, ground=False))
    # Kulspruta: kylmantel med hål, patronlåda, band och stöd
    b = B(302)
    b.cbox("#444a54", (0.105, 0.38, 0.125), loc=(0.03, -0.28, 0.455), bev=0.02)
    b.add("box", "#2a2d33", scale=(0.06, 0.22, 0.03), loc=(0.03, -0.27, 0.53), vary=0.02)
    tub(b, "#626a76", 0.05, -0.46, -0.84)
    for k in range(4):
        tub(b, "#2a2d33", 0.057, -0.5 - k * 0.09, -0.525 - k * 0.09)
    tub(b, "#1f2126", 0.026, -0.84, -0.94, seg=6); tub(b, "#c9822e", 0.036, -0.9, -0.94, seg=6)
    b.cbox("#66763e", (0.14, 0.15, 0.13), loc=(-0.085, -0.28, 0.36), bev=0.02)
    b.add("box", "#e8d08a", scale=(0.142, 0.05, 0.03), loc=(-0.085, -0.28, 0.375), vary=0.02)
    for k in range(5):
        b.add("box", "#e8b23a", scale=(0.028, 0.05, 0.028), loc=(-0.055 + k * 0.02, -0.3, 0.44 + k * 0.012), vary=0.05)
    for x in (-0.05, 0.11):
        b.add("box", "#2a2d33", scale=(0.018, 0.02, 0.16), loc=(x, -0.7, 0.37), rot=(0.3, 0.3 if x < 0 else -0.3, 0), vary=0.02)
    grepp(b, "#2e3138"); model("gun_kulspruta", b.obj("gun_kulspruta", ao=0.12, ground=False))
    # Hagelgevär: valnöt, mässing och två grova pipor
    b = B(303)
    b.cbox("#8a522c", (0.07, 0.24, 0.1), loc=(0.03, -0.1, 0.42), rot=(-0.12, 0, 0), bev=0.02, vary=0.05)
    b.cbox("#c9973a", (0.09, 0.13, 0.1), loc=(0.03, -0.27, 0.45), bev=0.018)
    b.cbox("#9c6236", (0.1, 0.2, 0.06), loc=(0.03, -0.45, 0.425), bev=0.018, vary=0.05)
    for x in (-0.005, 0.065):
        tub(b, "#565d69", 0.034, -0.32, -0.82, 0.475, x); tub(b, "#c9973a", 0.04, -0.76, -0.79, 0.475, x); tub(b, "#17181b", 0.024, -0.82, -0.826, 0.475, x, vary=0)
    b.add("box", "#17181b", scale=(0.02, 0.03, 0.03), loc=(0.03, -0.78, 0.52), vary=0)
    model("gun_hagel", b.obj("gun_hagel", ao=0.12, ground=False))
    # Raketgevär: rör på axeln, gula ringar, sköld och röd spetsig raket
    b = B(304)
    tub(b, "#64803e", 0.085, 0.16, -0.58, 0.62, 0.13, 10, vary=0.04)
    tub(b, "#3a4a28", 0.12, 0.24, 0.14, 0.62, 0.13, 10, r2=0.09); tub(b, "#3a4a28", 0.1, -0.5, -0.6, 0.62, 0.13, 10)
    for y in (0.05, -0.38):
        tub(b, "#f2c230", 0.09, y, y - 0.05, 0.62, 0.13, 10)
    tub(b, "#f1ede2", 0.058, -0.58, -0.68, 0.62, 0.13)
    b.add("cone", "#e0402e", seg=8, r1=0.078, r2=0.0, depth=0.18, loc=(0.13, -0.77, 0.62), rot=R90, center=True, vary=0.03)
    b.cbox("#3a4a28", (0.05, 0.1, 0.17), loc=(0.12, -0.28, 0.48), bev=0.014)
    b.cbox("#2a2d33", (0.05, 0.13, 0.07), loc=(0.235, -0.28, 0.69), bev=0.014); b.lys(b.add("box", "#7fe8ff", scale=(0.034, 0.01, 0.045), loc=(0.235, -0.349, 0.69), vary=0))
    model("gun_raket", b.obj("gun_raket", ao=0.14, ground=False))
    # Laser: vit kåpa, turkos kärna, tre fokusringar
    b = B(305)
    b.cbox("#f3f5f8", (0.095, 0.36, 0.12), loc=(0.03, -0.28, 0.455), bev=0.03)
    b.cbox("#5b6472", (0.06, 0.2, 0.05), loc=(0.03, -0.24, 0.535), bev=0.014)
    for x in (-0.02, 0.08):
        b.lys(b.add("box", "#3ff0ff", scale=(0.012, 0.28, 0.03), loc=(x, -0.29, 0.465), vary=0))
    tub(b, "#3ff0ff", 0.026, -0.46, -0.74, glow=True)
    for k in range(3):
        tub(b, "#c3cad4", 0.058 - k * 0.008, -0.5 - k * 0.08, -0.53 - k * 0.08, seg=10)
    b.lys(b.add("ico", "#c8fbff", scale=0.036, loc=(0.03, -0.75, 0.46), vary=0))
    grepp(b, "#8a93a0"); model("gun_laser", b.obj("gun_laser", ao=0.12, ground=False))


def world2_guns():
    # Plasmakanon: violett kolv, glödande spolar och ett plasmaklot i en gaffel
    b = B(306)
    b.cbox("#4a3f66", (0.11, 0.36, 0.13), loc=(0.03, -0.26, 0.455), bev=0.025)
    b.lys(b.add("cyl", "#d08bff", seg=8, r1=0.035, depth=0.14, loc=(0.03, -0.2, 0.53), rot=R90, center=True, vary=0))
    tub(b, "#6d5c94", 0.05, -0.42, -0.66)
    for k in range(3):
        tub(b, "#c77dff", 0.066, -0.46 - k * 0.07, -0.49 - k * 0.07, seg=10, glow=True)
    b.lys(b.add("ico", "#eccbff", scale=0.07, loc=(0.03, -0.76, 0.46), vary=0.02))
    for a in (0.5, 0.5 + TAU / 3, 0.5 + 2 * TAU / 3):
        b.add("box", "#e8b84a", scale=(0.022, 0.2, 0.022), loc=(0.03 + math.cos(a) * 0.08, -0.74, 0.46 + math.sin(a) * 0.08), vary=0.02)
    grepp(b, "#352c4c"); model("gun_plasma", b.obj("gun_plasma", ao=0.12, ground=False))
    # Blixtkastare: koppar, glasrör och två gaffelspetsar med en blixt emellan
    b = B(307)
    b.cbox("#c67c40", (0.1, 0.3, 0.115), loc=(0.03, -0.24, 0.455), bev=0.022)
    for k in range(3):
        b.add("box", "#8a5228", scale=(0.106, 0.02, 0.12), loc=(0.03, -0.16 - k * 0.07, 0.455), vary=0.02)
    tub(b, "#bfe6ff", 0.055, -0.38, -0.54, glow=True); tub(b, "#e8b84a", 0.066, -0.53, -0.57)
    for x in (-0.03, 0.09):
        tub(b, "#e8b84a", 0.018, -0.56, -0.8, x=x, seg=6)
        b.lys(b.add("ico", "#fff7a0", scale=0.034, loc=(x, -0.81, 0.46), vary=0))
    b.lys(b.poly([(-0.02, -0.8, 0.47), (0.02, -0.78, 0.49), (0.04, -0.8, 0.45), (0.08, -0.8, 0.475), (0.04, -0.79, 0.47), (0.02, -0.8, 0.462)], [(0, 1, 5), (1, 2, 5), (2, 3, 4)], "#fffbd0"))
    grepp(b, "#7a4a26"); model("gun_blixt", b.obj("gun_blixt", ao=0.12, ground=False))


def crate():
    """Vapenlådan: grön militärlåda av plankor med stålhörn, gult band, stjärna, lås och handtag."""
    b = B(311)
    b.cbox("#5a6b3a", (1.62, 1.12, 1.0), loc=(0, 0, 0.56), bev=0.04, vary=0.03)
    for z in (0.22, 0.55, 0.88):
        b.cbox("#71854a", (1.68, 1.18, 0.26), loc=(0, 0, z), bev=0.03, vary=0.06)
    b.cbox("#7d9252", (1.8, 1.3, 0.16), loc=(0, 0, 1.12), bev=0.05, vary=0.03)
    for x in (-0.84, 0.84):
        for y in (-0.59, 0.59):
            b.cbox("#aeb6c1", (0.17, 0.17, 1.18), loc=(x, y, 0.6), bev=0.03)
            b.cbox("#8d949e", (0.24, 0.24, 0.1), loc=(x, y, 0.05), bev=0.02)
    for x in (-0.45, 0.45):
        b.cbox("#f2c230", (0.16, 1.34, 1.2), loc=(x, 0, 0.6), bev=0.02)
    for s in (-1, 1):
        b.cbox("#8d949e", (0.26, 0.08, 0.26), loc=(0, s * 0.63, 1.0), bev=0.02)
        b.cbox("#e8b23a", (0.12, 0.05, 0.12), loc=(0, s * 0.68, 0.97), bev=0.02)
        b.cbox("#3a3128", (0.08, 0.5, 0.08), loc=(s * 0.92, 0, 0.72), bev=0.02)
        # vit stjärna på fram- och baksidan
        pts = [(math.sin(k * TAU / 10) * (0.2 if k % 2 == 0 else 0.085), s * 0.601, 0.52 + math.cos(k * TAU / 10) * (0.2 if k % 2 == 0 else 0.085)) for k in range(10)]
        b.poly(pts + [(0, s * 0.62, 0.52)], [(10, k, (k + 1) % 10) if s > 0 else (10, (k + 1) % 10, k) for k in range(10)], "#f7f3e6", vary=0.02)
    return model("crate", b.obj("crate", ao=0.6))


# ---------------------------------------------------------------- hinder och bana

def barrel():
    """Spärrtunna: rostig ståltunna med band, varningsränder runt om, dödskallefärger och ett glödande lock."""
    b = B(21)
    b.add("cyl", "#48596d", seg=18, r1=1.03, depth=2.2, vary=0.05, top="#5b6e84")
    for z in (0.0, 0.62, 1.46, 2.08):
        b.add("cyl", "#7c8da0", seg=18, r1=1.1, depth=0.13, loc=(0, 0, z), vary=0.03)
    for k in range(18):   # sneda varningsränder, en per yta
        a0, a1 = k * TAU / 18, (k + 1) * TAU / 18
        r, z0, z1 = 1.045, 0.78, 1.42
        for col, u, w in (("#f7c62e", 0.0, 0.5), ("#25262b", 0.5, 1.0)):
            def p(t, z):
                a = a0 + (a1 - a0) * t
                rr = r * math.cos((a1 - a0) / 2) / math.cos(a - (a0 + a1) / 2)
                return (math.cos(a) * rr, math.sin(a) * rr, z)
            b.poly([p(u, z0), p(w, z0), p(w, z1), p(u, z1)], [(0, 1, 2, 3)], col, vary=0.02)
    b.add("cyl", "#39475a", seg=18, r1=0.93, depth=0.03, loc=(0, 0, 2.2), vary=0.03)
    b.add("cyl", "#c94a2e", seg=8, r1=0.24, depth=0.1, loc=(0.42, 0.2, 2.22), vary=0.03)
    b.lys(b.add("cyl", "#ff8a2a", seg=8, r1=0.13, depth=0.03, loc=(0.42, 0.2, 2.32), vary=0))
    b.add("cyl", "#8d9aab", seg=6, r1=0.1, depth=0.07, loc=(-0.45, -0.3, 2.22), vary=0.03)
    for k in range(5):    # rostfläckar
        a = b.rnd.uniform(0, TAU); z = b.rnd.choice((0.3, 0.42, 1.75))
        b.add("box", "#a2603a", scale=(0.03, b.rnd.uniform(0.12, 0.3), b.rnd.uniform(0.1, 0.24)), loc=(math.cos(a) * 1.02, math.sin(a) * 1.02, z), rot=(0, 0, a), vary=0.08)
    return model("barrel", b.obj("barrel", ao=0.7))


def gatepost():
    b = B(31)
    b.cbox("#4a5568", (0.42, 0.42, 0.22), loc=(0, 0, 0.11), bev=0.05)
    b.cbox("#e6eaf0", (0.22, 0.22, 2.2), loc=(0, 0, 1.25), bev=0.045)
    for z in (0.55, 2.25):
        b.cbox("#7d8999", (0.3, 0.3, 0.14), loc=(0, 0, z), bev=0.03)
    b.lys(b.add("box", "#ffe9a0", scale=(0.07, 0.235, 1.3), loc=(0, 0, 1.4), vary=0))
    b.lys(b.add("ico", "#fff1b8", scale=(0.15, 0.15, 0.17), loc=(0, 0, 2.52), vary=0.02))
    return model("gatepost", b.obj("gatepost", ao=0.4))


def railing():
    """Motorvägsräcke, 4 m långt (längs -Y): betongfot, vågprofil i stål och gula reflexer."""
    b = B(41)
    b.cbox("#8d95a1", (0.42, 3.98, 0.3), loc=(0, -2.0, 0.15), bev=0.06, taper=0.8)
    for y in (-0.5, -2.0, -3.5):
        b.cbox("#5b6472", (0.14, 0.16, 0.75), loc=(0.05, y, 0.5), bev=0.03)
    for z in (0.52, 0.72):
        b.cbox("#c5ccd6", (0.09, 4.0, 0.15), loc=(-0.06, -2.0, z), bev=0.035)
    b.add("box", "#6c7583", scale=(0.05, 4.0, 0.06), loc=(-0.05, -2.0, 0.62), vary=0.02)
    for k in range(4):
        b.add("box", "#f7b52a" if k % 2 == 0 else "#d8402f", scale=(0.03, 0.24, 0.1), loc=(-0.2, -0.5 - k, 0.2), vary=0.02)
    return model("railing", b.obj("railing", ao=0.4))


def tower(name, seed, w, d, h, col, glas):
    """Skyskrapa: glasband med tända rum, pelare i hörnen, indragen topp med tekniklåda, helikopterplatta eller antenn."""
    b = B(seed); r = b.rnd
    b.add("box", col, scale=(w, d, h), loc=(0, 0, h / 2), vary=0.03, top=mix(col, "#dfe9f5", 0.3))
    n = int(h / 3.0)
    for f in range(n - 1):
        z = 2.2 + f * 3.0
        for s in (-1, 1):
            for k in range(3):      # tre fönster per sida och våning, några lyser
                lyser = r.random() < 0.16
                c = "#ffe2a0" if lyser else mix(glas, "#ffffff", r.uniform(0, 0.25))
                u = (k - 1) * 0.29
                v1 = b.add("box", c, scale=(w * 0.25, 0.1, 1.7), loc=(u * w, s * d / 2, z), vary=0.03)
                v2 = b.add("box", c, scale=(0.1, d * 0.25, 1.7), loc=(s * w / 2, u * d, z), vary=0.03)
                if lyser:
                    b.lys(v1 + v2)
    for x in (-1, 1):
        for y in (-1, 1):
            b.add("box", mix(col, "#ffffff", 0.3), scale=(0.7, 0.7, h + 0.8), loc=(x * w / 2, y * d / 2, h / 2 + 0.4), vary=0.02)
    b.add("box", mix(col, "#ffffff", 0.42), scale=(w + 0.5, d + 0.5, 0.6), loc=(0, 0, h + 0.2), vary=0.02)
    b.add("box", mix(col, "#20283a", 0.35), scale=(w * 0.55, d * 0.55, 2.4), loc=(-w * 0.1, 0, h + 1.6), vary=0.04, top="#aab6c8")
    if w > 10:   # helikopterplatta
        b.add("cyl", "#46526a", seg=10, r1=2.6, depth=0.35, loc=(w * 0.24, 0, h + 1.2), vary=0.02)
        for x in (-0.7, 0.7):
            b.add("box", "#ffd84a", scale=(0.35, 2.4, 0.06), loc=(w * 0.24 + x, 0, h + 1.6), vary=0)
        b.add("box", "#ffd84a", scale=(1.3, 0.35, 0.06), loc=(w * 0.24, 0, h + 1.6), vary=0)
    else:
        b.add("cyl", "#e8edf4", seg=5, r1=0.16, r2=0.05, depth=7, loc=(-w * 0.1, 0, h + 2.8), vary=0.02)
        b.lys(b.add("ico", "#ff4a3a", scale=0.3, loc=(-w * 0.1, 0, h + 9.9), vary=0))
        for k in range(2):
            b.add("box", "#c2ccd9", scale=(1.3, 1.3, 1.0), loc=(w * 0.3, (k - 0.5) * 2.6, h + 0.9), vary=0.03)
    return model(name, b.obj(name, ao=2.2, ground=False))


def finish():
    """Målportalen: fackverkspelare, rutigt band, lysande lampor och segerfanor."""
    b = B(51)
    for x in (-5.4, 5.4):
        b.cbox("#3f4a5e", (1.0, 1.0, 0.4), loc=(x, 0, 0.2), bev=0.1)
        for ox in (-0.24, 0.24):
            for oy in (-0.24, 0.24):
                b.add("box", "#e6eaf0", scale=(0.12, 0.12, 5.0), loc=(x + ox, oy, 2.7), vary=0.02)
        for k in range(6):
            for oy in (-0.24, 0.24):
                b.add("box", "#b9c2cf", scale=(0.07, 0.06, 0.92), loc=(x, oy, 0.85 + k * 0.76), rot=(0, 0.62 if k % 2 else -0.62, 0), vary=0.02)
        b.cbox("#d8402f", (0.8, 0.8, 0.25), loc=(x, 0, 5.3), bev=0.06)
        b.add("cyl", "#f2c94a", seg=6, r1=0.05, depth=1.7, loc=(x, 0, 5.4), vary=0.02)
        b.add("ico", "#ffe27a", scale=0.12, loc=(x, 0, 7.15), vary=0)
        s = 1 if x > 0 else -1      # fana i två fält som böljar
        for j in range(3):
            x0, x1 = x + s * (0.05 + j * 0.45), x + s * (0.5 + j * 0.45); y0, y1 = (0, 0.12, -0.06, 0.1)[j:j + 2]
            c = "#d8402f" if j % 2 == 0 else "#f7f3e6"
            q = [(x0, y0, 7.0 - j * 0.04), (x1, y1, 6.96 - j * 0.04), (x1, y1, 6.2 + j * 0.05), (x0, y0, 6.15 + j * 0.05)]
            b.poly(q, [(0, 1, 2, 3)], c); b.poly(q, [(3, 2, 1, 0)], c)
    b.cbox("#2f3a4e", (11.4, 0.5, 1.2), loc=(0, 0, 4.78), bev=0.08)
    for k in range(20):
        for row in range(2):
            b.add("box", "#fbf9f2" if (k + row) % 2 == 0 else "#1f2128", scale=(0.52, 0.58, 0.42), loc=(-4.94 + k * 0.52, 0, 4.55 + row * 0.42), vary=0.01)
    b.cbox("#e8b23a", (11.5, 0.62, 0.12), loc=(0, 0, 4.24), bev=0.04); b.cbox("#e8b23a", (11.5, 0.62, 0.12), loc=(0, 0, 5.3), bev=0.04)
    for k in range(9):
        for s in (-1, 1):
            b.lys(b.add("ico", "#fff0a8", scale=0.11, loc=(-4.8 + k * 1.2, s * 0.33, 5.3), vary=0))
    return model("finish", b.obj("finish", ao=0.8))


# ---------------------------------------------------------------- bossarna (delar: body, armL, armR; armarnas fästen rörs inte)

def flik(b, pts, col, vary=0.03):
    """Tyg med fram- och baksida: rader av punkter (lika många per rad) som kläs med fyrhörningar."""
    n = len(pts[0])
    P = [p for rad in pts for p in rad]
    fs = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(len(pts) - 1) for j in range(n - 1)]
    b.poly(P, fs, col, vary); b.poly([(x, y + 0.03, z) for x, y, z in P], [f[::-1] for f in fs], mix(col, "#1a0c14", 0.25), vary)


def boss():
    """Bossen: röd barbarhövding med hornhjälm, skägg, pälskrage, sköld och taggklubba."""
    red, dark, metal, skin, guld = "#cf4030", "#7a2a22", "#a9b2be", "#eaa882", "#e8b23a"
    parts = []
    b = B(61)
    for x in (-0.33, 0.33):
        b.cbox(dark, (0.42, 0.46, 0.7), loc=(x, 0, 0.62), bev=0.08, taper=1.12)
        b.cbox("#4a3426", (0.46, 0.66, 0.34), loc=(x, -0.07, 0.17), bev=0.08)
        b.cbox("#d9c7a4", (0.52, 0.56, 0.14), loc=(x, -0.02, 0.38), bev=0.05, vary=0.08)      # pälskant
        b.cbox(metal, (0.3, 0.1, 0.26), loc=(x, -0.25, 0.72), bev=0.04)
    b.cbox(red, (1.2, 0.8, 1.05), loc=(0, 0, 1.47), bev=0.14, taper=1.18)
    b.cbox(metal, (0.98, 0.16, 0.66), loc=(0, -0.42, 1.6), bev=0.06, taper=1.12)
    for x in (-0.3, 0.3):
        b.cbox(mix(metal, "#ffffff", 0.3), (0.36, 0.08, 0.4), loc=(x * 0.85, -0.52, 1.66), bev=0.05)
    b.cbox("#5a3a26", (1.24, 0.86, 0.2), loc=(0, 0, 0.98), bev=0.05); b.cbox(guld, (0.34, 0.1, 0.28), loc=(0, -0.45, 0.98), bev=0.05)
    b.lys(b.add("ico", "#ff6a3a", scale=(0.09, 0.04, 0.09), loc=(0, -0.51, 0.98), vary=0))
    for k in range(4):     # läderremsor
        b.cbox("#6b4630", (0.2, 0.07, 0.42), loc=(-0.39 + k * 0.26, -0.4, 0.72), bev=0.02, vary=0.06)
    for k in range(9):     # pälskrage
        a = k * TAU / 9
        b.add("ico", "#e6d6b6", scale=(0.25, 0.22, 0.17), loc=(math.cos(a) * 0.5, math.sin(a) * 0.32, 2.06), sub=1, jitter=0.03, vary=0.07)
    b.dome(skin, (0.4, 0.38, 0.42), loc=(0, -0.06, 2.4), sub=2, lo=-1, hi=0.4)
    b.add("ico", skin, scale=(0.1, 0.12, 0.1), loc=(0, -0.45, 2.38), vary=0.02)
    for k in range(5):     # skägg
        b.add("cone", "#8a3a1e", seg=5, r1=0.13, r2=0.02, depth=0.42 - abs(k - 2) * 0.07, loc=((k - 2) * 0.14, -0.34 + abs(k - 2) * 0.05, 2.26), rot=(math.pi + 0.25, 0, 0), vary=0.07)
    b.add("box", "#b04a26", scale=(0.42, 0.08, 0.08), loc=(0, -0.42, 2.27), vary=0.04)
    b.dome(metal, (0.47, 0.47, 0.42), loc=(0, 0.0, 2.52), sub=2, lo=-0.05, top="#dfe6ee")
    b.add("cyl", guld, seg=12, r1=0.5, depth=0.1, loc=(0, 0, 2.46), vary=0.03)
    b.cbox(guld, (0.1, 0.3, 0.42), loc=(0, -0.36, 2.66), rot=(-0.5, 0, 0), bev=0.03)
    for x in (-1, 1):
        b.add("cyl", "#cdbf9e", seg=7, r1=0.14, r2=0.1, depth=0.3, loc=(x * 0.4, 0, 2.62), rot=(0, x * 1.15, 0), vary=0.04)
        b.add("cone", "#f7efd8", seg=7, r1=0.11, r2=0.0, depth=0.55, loc=(x * 0.65, 0, 2.72), rot=(0, x * 0.25, 0), vary=0.03)
        b.lys(b.add("box", "#ffe04a", scale=(0.12, 0.03, 0.06), loc=(x * 0.15, -0.425, 2.44), rot=(0, x * -0.3, 0), vary=0))
        b.add("box", "#6a2c18", scale=(0.18, 0.05, 0.05), loc=(x * 0.15, -0.43, 2.5), rot=(0, x * -0.35, 0), vary=0)
    parts.append(b.obj("body", (0, 0, 0), ao=0.7))
    for side, x in (("L", 0.82), ("R", -0.82)):
        b = B(62)
        b.dome(metal, (0.36, 0.38, 0.3), loc=(0, 0, 0.05), sub=1, lo=-0.4)
        b.add("cone", "#f7efd8", seg=5, r1=0.09, r2=0, depth=0.32, loc=(0.08 if side == "L" else -0.08, 0, 0.3), vary=0.02)
        b.cbox(skin, (0.32, 0.34, 0.5), loc=(0, 0, -0.32), bev=0.09)
        b.cbox("#5a3a26", (0.37, 0.39, 0.32), loc=(0, 0, -0.66), bev=0.06); b.cbox(guld, (0.4, 0.42, 0.07), loc=(0, 0, -0.55), bev=0.02)
        b.cbox(skin, (0.3, 0.32, 0.24), loc=(0, -0.03, -0.93), bev=0.08)
        if side == "L":
            rt = (math.pi / 2, 0, 0.2)
            b.add("cyl", "#8a5a34", seg=12, r1=0.68, depth=0.1, loc=(0.2, -0.26, -0.6), rot=rt, vary=0.07)
            b.add("cyl", red, seg=12, r1=0.54, depth=0.05, loc=(0.2, -0.36, -0.6), rot=rt, vary=0.04)
            b.add("cyl", guld, seg=8, r1=0.22, r2=0.12, depth=0.14, loc=(0.2, -0.4, -0.6), rot=rt, vary=0.03)
            for k in range(8):
                a = k * TAU / 8
                b.add("ico", metal, scale=0.06, loc=(0.2 + math.cos(a) * 0.6, -0.38 + math.cos(a) * 0.12, -0.6 + math.sin(a) * 0.6), sub=1, vary=0.02)
        else:
            b.add("cyl", "#7a5030", seg=7, r1=0.06, r2=0.1, depth=1.35, loc=(0, -0.05, -1.05), rot=(0.62, 0, 0), vary=0.05)
            b.add("ico", "#5a616d", scale=(0.32, 0.32, 0.42), loc=(0, -0.83, 0.03), rot=(0.62, 0, 0), sub=1, vary=0.06)
            for k in range(8):
                a = k * TAU / 4; z = -0.12 if k < 4 else 0.16
                b.add("cone", "#dfe5ec", seg=4, r1=0.07, r2=0, depth=0.2, loc=(math.cos(a) * 0.27, -0.83 + math.sin(a) * 0.24, 0.03 + z + math.sin(a) * 0.2), rot=(0 if k % 2 == 0 else -math.sin(a) * 1.2, math.cos(a) * 1.5, 0), vary=0.02)
        parts.append(b.obj("arm" + side, (x, 0, 1.9), ao=0.5, ground=False))
    return model("boss", parts)


def bigboss():
    """Storbossen: krigsherre i svart och guld med mask, glödande ögon, trasig mantel och krigshammare."""
    blk, gold, red, stal = "#3a3a48", "#e6b040", "#b8302a", "#7b8492"
    parts = []
    b = B(81)
    for x in (-0.4, 0.4):
        b.cbox(blk, (0.5, 0.55, 0.85), loc=(x, 0, 0.68), bev=0.09, taper=1.12)
        b.cbox("#2a2a36", (0.56, 0.8, 0.32), loc=(x, -0.08, 0.16), bev=0.09); b.cbox(gold, (0.5, 0.2, 0.2), loc=(x, -0.42, 0.14), bev=0.07)
        b.cbox(gold, (0.4, 0.14, 0.34), loc=(x, -0.3, 0.86), bev=0.06); b.add("cone", gold, seg=4, r1=0.09, r2=0, depth=0.26, loc=(x, -0.36, 0.9), rot=(1.2, 0, 0), vary=0.02)
        b.cbox(gold, (0.46, 0.08, 0.1), loc=(x, -0.29, 0.5), bev=0.03)
    b.cbox(blk, (1.4, 0.95, 1.25), loc=(0, 0, 1.62), bev=0.16, taper=1.24)
    b.cbox(gold, (1.2, 0.16, 0.86), loc=(0, -0.5, 1.76), bev=0.08, taper=1.15); b.cbox("#2a2a36", (0.96, 0.1, 0.66), loc=(0, -0.58, 1.76), bev=0.06, taper=1.12)
    b.lys(b.add("ico", "#ff4a2e", scale=(0.21, 0.09, 0.26), loc=(0, -0.63, 1.8), vary=0.02))
    for x in (-1, 1):
        for k in range(3):
            b.cbox(gold, (0.3, 0.05, 0.06), loc=(x * 0.36, -0.64, 1.62 + k * 0.14), rot=(0, x * 0.35, 0), bev=0.015)
    b.cbox(gold, (1.44, 1.0, 0.2), loc=(0, 0, 1.03), bev=0.06); b.cbox(red, (0.42, 0.08, 0.72), loc=(0, -0.5, 0.72), bev=0.03, taper=1.1); b.cbox(gold, (0.44, 0.1, 0.08), loc=(0, -0.51, 0.4), bev=0.02)
    # mantel med fållar och trasig nederkant
    flik(b, [[((j - 3) * 0.24 * w, 0.56 + (0.1 if j % 2 else 0) + d, z + (dz if j % 2 else 0)) for j in range(7)] for w, d, z, dz in ((0.95, 0, 2.4, 0), (1.1, 0.1, 1.5, 0), (1.3, 0.24, 0.55, 0), (1.35, 0.28, 0.2, -0.16))], red)
    for k in range(7):
        a = math.pi * k / 6
        b.add("ico", "#8a8f9c", scale=(0.26, 0.2, 0.17), loc=(math.cos(a) * 0.7, 0.14 + math.sin(a) * 0.4, 2.36), sub=1, jitter=0.03, vary=0.08)
    b.dome("#2a2a36", (0.42, 0.42, 0.46), loc=(0, -0.04, 2.7), sub=2, lo=-1, hi=0.5)
    b.cbox(gold, (0.52, 0.14, 0.5), loc=(0, -0.4, 2.66), bev=0.08, taper=1.15)      # mask
    for k in range(4):
        b.add("box", "#1d1a22", scale=(0.05, 0.03, 0.2), loc=(-0.15 + k * 0.1, -0.475, 2.54), vary=0)
    b.dome(blk, (0.54, 0.55, 0.5), loc=(0, 0.02, 2.84), sub=2, lo=-0.05, top="#5a5a6c")
    b.add("cyl", gold, seg=12, r1=0.57, depth=0.11, loc=(0, 0.0, 2.8), vary=0.03)
    for k in range(5):
        b.add("cone", red, seg=4, r1=0.13, r2=0, depth=0.5 - abs(k - 2) * 0.06, loc=(0, -0.34 + k * 0.17, 3.2 - abs(k - 2) * 0.07), rot=(0.5 - k * 0.3, 0, 0), vary=0.06)
    for x in (-1, 1):
        for i, (dx, z, r0, r1, L, rt) in enumerate(((0.5, 2.9, 0.16, 0.13, 0.36, 1.25), (0.82, 3.0, 0.13, 0.08, 0.36, 0.6), (1.0, 3.28, 0.08, 0.0, 0.46, -0.1))):
            b.add("cone" if r1 == 0 else "cyl", gold, seg=7, r1=r0, r2=r1, depth=L, loc=(x * dx, 0, z), rot=(0, x * rt, 0), vary=0.03)
        b.lys(b.add("box", "#ff5a2e", scale=(0.15, 0.03, 0.07), loc=(x * 0.14, -0.48, 2.76), rot=(0, x * -0.35, 0), vary=0))
    parts.append(b.obj("body", (0, 0, 0), ao=0.8))
    for side, x in (("L", 1.0), ("R", -1.0)):
        s = 1 if side == "L" else -1
        b = B(82)
        b.dome(blk, (0.5, 0.5, 0.4), loc=(s * 0.05, 0, 0.08), sub=2, lo=-0.3); b.add("cyl", gold, seg=10, r1=0.5, depth=0.08, loc=(s * 0.05, 0, -0.04), vary=0.03)
        for k in range(3):
            b.add("cone", gold, seg=5, r1=0.11, r2=0.0, depth=0.42, loc=(s * (0.05 + k * 0.17), 0, 0.42 - k * 0.12), rot=(0, s * k * 0.45, 0), vary=0.03)
        b.cbox("#2a2a36", (0.4, 0.42, 0.55), loc=(0, 0, -0.38), bev=0.09)
        b.cbox(blk, (0.48, 0.5, 0.42), loc=(0, 0, -0.76), bev=0.08); b.cbox(gold, (0.52, 0.54, 0.08), loc=(0, 0, -0.6), bev=0.03); b.cbox(gold, (0.52, 0.54, 0.08), loc=(0, 0, -0.93), bev=0.03)
        b.cbox("#5a5a6c", (0.36, 0.38, 0.28), loc=(0, -0.04, -1.1), bev=0.08)
        if side == "R":
            b.add("cyl", "#6a4a34", seg=7, r1=0.075, depth=1.9, loc=(0, 0.1, -1.4), rot=(0.6, 0, 0), vary=0.05)
            hr = (0.6, 0, 0)
            b.cbox(stal, (0.62, 0.56, 0.62), loc=(0, -1.02, 0.2), rot=hr, bev=0.08)
            for sx in (-1, 1):
                b.cbox(mix(stal, "#ffffff", 0.25), (0.22, 0.72, 0.76), loc=(sx * 0.4, -1.02, 0.2), rot=hr, bev=0.09)
                b.lys(b.add("box", "#ff6a2e", scale=(0.03, 0.3, 0.3), loc=(sx * 0.515, -1.02, 0.2), rot=hr, vary=0))
            b.cbox(gold, (0.66, 0.16, 0.66), loc=(0, -1.02, 0.2), rot=hr, bev=0.04)
        else:
            rt = (0, 0, 0.15)
            b.cbox(gold, (1.0, 0.12, 1.1), loc=(0.15, -0.36, -0.66), rot=rt, bev=0.1); b.cbox(blk, (0.84, 0.1, 0.94), loc=(0.15, -0.42, -0.66), rot=rt, bev=0.08)
            b.add("cone", gold, seg=4, r1=0.44, r2=0, depth=0.4, loc=(0.15, -0.36, -1.18), rot=(math.pi, 0, 0.785), vary=0.02)
            for k in range(2):
                b.cbox(gold, (0.76 - k * 0.6, 0.06, 0.1 + k * 0.7), loc=(0.15, -0.48, -0.66), rot=rt, bev=0.02)
            b.lys(b.add("ico", "#ff4a2e", scale=(0.19, 0.09, 0.19), loc=(0.15, -0.52, -0.66), vary=0.02))
        parts.append(b.obj("arm" + side, (x, 0, 2.15), ao=0.5, ground=False))
    return model("bigboss", parts)


def megaboss():
    """Megabossen på bana 100: stridsrobot med reaktor, hydraulik, raketkapslar, kanon och klo."""
    st, dk, red, glow, gul = "#b3bcc8", "#434b5a", "#d2432f", "#4af2ff", "#f2b92e"
    parts = []
    b = B(91)
    for x in (-0.58, 0.58):
        b.cbox(dk, (0.42, 0.46, 0.7), loc=(x, 0, 1.18), bev=0.06); b.cbox(st, (0.62, 0.66, 0.62), loc=(x, -0.02, 0.62), bev=0.1, taper=0.86)
        b.cbox(st, (0.86, 1.1, 0.3), loc=(x, -0.12, 0.17), bev=0.1); b.cbox(red, (0.88, 0.3, 0.2), loc=(x, -0.56, 0.16), bev=0.06)
        for k in range(3):
            b.cbox(dk, (0.2, 0.16, 0.14), loc=(x + (k - 1) * 0.27, -0.74, 0.1), bev=0.04)
        b.add("cyl", gul, seg=10, r1=0.24, depth=0.74, loc=(x, 0, 0.98), rot=(0, math.pi / 2, 0), center=True, vary=0.03)
        b.add("cyl", dk, seg=8, r1=0.13, depth=0.8, loc=(x, 0, 0.98), rot=(0, math.pi / 2, 0), center=True, vary=0.02)
        for ox in (-0.2, 0.2):
            b.add("cyl", "#dfe5ec", seg=6, r1=0.045, depth=0.75, loc=(x + ox, 0.32, 0.6), vary=0.02)
    b.cbox(dk, (1.3, 0.9, 0.4), loc=(0, 0, 1.5), bev=0.08)
    b.cbox(st, (1.75, 1.15, 1.35), loc=(0, 0, 2.3), bev=0.18, taper=1.14)
    b.cbox(red, (1.86, 1.24, 0.24), loc=(0, 0, 1.8), bev=0.06)
    for k in range(7):     # varningsränder i midjan
        b.add("box", gul if k % 2 == 0 else "#25262b", scale=(0.2, 0.06, 0.18), loc=(-0.6 + k * 0.2, -0.62, 1.8), vary=0.02)
    b.cbox(dk, (1.24, 0.14, 0.86), loc=(0, -0.64, 2.42), bev=0.08)
    b.add("cyl", "#dfe5ec", seg=14, r1=0.4, depth=0.12, loc=(0, -0.72, 2.42), rot=R90, center=True, vary=0.02)
    b.lys(b.add("cyl", glow, seg=12, r1=0.3, r2=0.22, depth=0.16, loc=(0, -0.76, 2.42), rot=R90, center=True, vary=0.03))
    b.lys(b.add("ico", "#ffffff", scale=(0.13, 0.06, 0.13), loc=(0, -0.85, 2.42), vary=0))
    for x in (-1, 1):
        for k in range(3):
            b.lys(b.add("box", "#ffb02e", scale=(0.16, 0.03, 0.05), loc=(x * 0.49, -0.72, 2.22 + k * 0.16), vary=0))
        b.cbox(red, (0.5, 0.2, 0.24), loc=(x * 0.62, -0.58, 2.86), bev=0.05)
        b.add("cyl", dk, seg=8, r1=0.14, depth=0.7, loc=(x * 0.5, 0.66, 2.7), vary=0.03)       # avgasrör på ryggen
        b.lys(b.add("cyl", "#ff8a2e", seg=8, r1=0.09, depth=0.04, loc=(x * 0.5, 0.66, 3.4), vary=0))
    b.cbox(dk, (0.5, 0.5, 0.2), loc=(0, 0, 3.05), bev=0.05)
    b.cbox(st, (0.86, 0.8, 0.58), loc=(0, -0.05, 3.38), bev=0.12, taper=0.84); b.cbox(red, (0.24, 0.84, 0.14), loc=(0, -0.05, 3.7), bev=0.05)
    b.cbox("#252a35", (0.76, 0.1, 0.24), loc=(0, -0.44, 3.4), bev=0.04)
    for x in (-1, 1):
        b.lys(b.add("box", "#ff4a36", scale=(0.24, 0.05, 0.1), loc=(x * 0.18, -0.49, 3.41), rot=(0, x * -0.25, 0), vary=0))
        b.cbox(dk, (0.12, 0.4, 0.34), loc=(x * 0.44, 0, 3.4), bev=0.04)
    b.cbox(dk, (0.5, 0.12, 0.14), loc=(0, -0.44, 3.17), bev=0.03)
    b.add("cyl", "#dfe5ec", seg=5, r1=0.03, depth=0.75, loc=(0.36, 0.15, 3.6), vary=0.02); b.lys(b.add("ico", "#ff4a36", scale=0.07, loc=(0.36, 0.15, 4.38), vary=0))
    for x in (-1, 1):
        b.cbox(dk, (0.74, 0.9, 0.68), loc=(x * 1.0, 0.12, 3.3), bev=0.08); b.cbox(red, (0.78, 0.5, 0.12), loc=(x * 1.0, 0.16, 3.66), bev=0.04)
        for i in range(2):
            for j in range(2):
                p = (x * 1.0 + (i - 0.5) * 0.32, -0.34, 3.3 + (j - 0.5) * 0.3)
                b.add("cyl", "#1d2028", seg=8, r1=0.135, depth=0.06, loc=p, rot=R90, center=True, vary=0.02)
                b.add("cone", "#f7f3e6", seg=6, r1=0.1, r2=0.0, depth=0.2, loc=(p[0], p[1] - 0.1, p[2]), rot=R90, center=True, vary=0.02)
                b.add("cone", red, seg=6, r1=0.055, r2=0.0, depth=0.12, loc=(p[0], p[1] - 0.16, p[2]), rot=R90, center=True, vary=0.02)
    parts.append(b.obj("body", (0, 0, 0), ao=0.8))
    for side, x in (("L", 1.3), ("R", -1.3)):
        b = B(92)
        b.dome(red, (0.52, 0.52, 0.48), loc=(0, 0, 0.05), sub=2, lo=-0.5); b.add("cyl", gul, seg=10, r1=0.2, depth=1.0, loc=(0, 0, 0.02), rot=(0, math.pi / 2, 0), center=True, vary=0.03)
        b.cbox(dk, (0.36, 0.36, 0.7), loc=(0, 0, -0.5), bev=0.06)
        for oy in (-0.22, 0.22):
            b.add("cyl", "#dfe5ec", seg=6, r1=0.045, depth=0.7, loc=(0, oy, -0.85), vary=0.02)
        b.cbox(st, (0.66, 0.68, 0.66), loc=(0, 0, -1.16), bev=0.12); b.cbox(red, (0.7, 0.72, 0.12), loc=(0, 0, -0.98), bev=0.04)
        if side == "R":
            b.add("cyl", dk, seg=12, r1=0.3, depth=0.9, loc=(0, -0.7, -1.2), rot=R90, center=True, vary=0.03)
            for k in range(3):
                b.add("cyl", gul if k == 1 else st, seg=12, r1=0.34, depth=0.1, loc=(0, -0.55 - k * 0.24, -1.2), rot=R90, center=True, vary=0.02)
            b.add("cyl", st, seg=12, r1=0.36, r2=0.28, depth=0.24, loc=(0, -1.22, -1.2), rot=R90, center=True, vary=0.02)
            b.lys(b.add("cyl", glow, seg=10, r1=0.19, depth=0.06, loc=(0, -1.35, -1.2), rot=R90, center=True, vary=0))
        else:
            b.add("cyl", dk, seg=10, r1=0.3, depth=0.2, loc=(0, 0, -1.66), vary=0.03)
            for k in range(3):
                a = k * TAU / 3 + math.pi / 2
                cx, cy = math.cos(a), math.sin(a)
                b.cbox(st, (0.17, 0.17, 0.44), loc=(cx * 0.3, cy * 0.3, -1.8), rot=(cy * 0.5, -cx * 0.5, a), bev=0.04)
                b.add("cone", gul, seg=4, r1=0.12, r2=0.0, depth=0.46, loc=(cx * 0.38, cy * 0.38, -1.95), rot=(math.pi + cy * 0.45, cx * 0.45, 0), vary=0.03)
        parts.append(b.obj("arm" + side, (x, 0, 2.6), ao=0.5, ground=False))
    return model("megaboss", parts)


def kristallstav(b, c, r, h, loc, rot, glow=False):
    """Slipad kristall: sexkantig stav med facetterad spets, ljusare mot toppen."""
    m = Euler(rot).to_matrix(); p = Vector(loc)
    v = b.add("cyl", c, seg=6, r1=r * 0.82, r2=r, depth=h * 0.72, loc=p, rot=rot, vary=0.12, top=mix(c, "#ffffff", 0.25))
    v2 = b.add("cone", mix(c, "#ffffff", 0.45), seg=6, r1=r, r2=0.0, depth=h * 0.28, loc=p + m @ Vector((0, 0, h * 0.72)), rot=rot, vary=0.14)
    if glow:
        b.lys(v + v2)


def crystalboss():
    """Kristalljätten: stengolem i flisor med glödande sprickor, kristallrygg och kristallnävar."""
    st, dk, cr, cr2 = "#75698c", "#4c4362", "#b67cff", "#4af2ff"
    parts = []
    b = B(101)
    for x in (-0.42, 0.42):
        b.add("ico", dk, scale=(0.36, 0.4, 0.34), loc=(x, 0, 0.8), sub=1, jitter=0.05, vary=0.1); b.cbox(st, (0.56, 0.68, 0.5), loc=(x, -0.05, 0.26), bev=0.13, vary=0.06)
        kristallstav(b, cr2, 0.09, 0.4, (x, -0.3, 0.5), (0.9, 0, 0), True)
    b.add("ico", dk, scale=(0.72, 0.56, 0.4), loc=(0, 0, 1.1), sub=1, jitter=0.06, vary=0.08)
    b.add("ico", st, scale=(1.05, 0.76, 0.74), loc=(0, 0, 1.78), sub=2, jitter=0.05, vary=0.09, top="#9a8cb4")
    for (x, z, rx, w) in ((-0.42, 1.95, 0.5, 0.5), (0.42, 1.95, -0.5, 0.5), (-0.3, 1.5, -0.6, 0.4), (0.3, 1.5, 0.6, 0.4), (0, 1.38, 0, 0.12)):
        b.lys(b.add("box", cr2, scale=(w, 0.08, 0.05), loc=(x, -0.69, z), rot=(0, rx, 0), vary=0))
    b.lys(b.add("ico", "#aef8ff", scale=(0.23, 0.14, 0.27), loc=(0, -0.72, 1.74), sub=1, vary=0.1))
    for k in range(9):
        a = -1.15 + k * 0.29
        kristallstav(b, cr if k % 2 == 0 else cr2, 0.15 + (k % 3) * 0.03, 1.05 + math.cos(a) * 0.55 + (k % 2) * 0.25, (math.sin(a) * 0.72, 0.42, 1.95 + math.cos(a) * 0.2), (-0.45, a * 0.62, 0))
    b.add("ico", st, scale=(0.44, 0.4, 0.4), loc=(0, -0.2, 2.55), sub=1, jitter=0.04, vary=0.08); b.cbox(dk, (0.52, 0.34, 0.2), loc=(0, -0.38, 2.36), bev=0.07)
    b.cbox(dk, (0.66, 0.2, 0.14), loc=(0, -0.54, 2.68), bev=0.05)
    for x in (-1, 1):
        b.lys(b.add("box", cr2, scale=(0.16, 0.05, 0.08), loc=(x * 0.17, -0.585, 2.57), rot=(0, x * -0.3, 0), vary=0))
        kristallstav(b, cr, 0.1, 0.55, (x * 0.24, -0.1, 2.82), (0, x * 0.5, 0))
    kristallstav(b, cr2, 0.13, 0.75, (0, -0.1, 2.85), (0, 0, 0), True)
    parts.append(b.obj("body", (0, 0, 0), ao=0.8))
    for side, x in (("L", 0.95), ("R", -0.95)):
        c = cr if side == "R" else cr2; s = 1 if side == "L" else -1
        b = B(102)
        b.add("ico", st, scale=(0.46, 0.46, 0.42), loc=(s * 0.1, 0, 0.05), sub=1, jitter=0.05, vary=0.09, top="#9a8cb4")
        for k in range(3):
            kristallstav(b, c, 0.1, 0.6 - k * 0.1, (s * (0.05 + k * 0.17), 0.05, 0.3 - k * 0.1), (0, s * (0.15 + k * 0.4), 0))
        b.cbox(dk, (0.36, 0.38, 0.5), loc=(0, 0, -0.42), bev=0.1, vary=0.06); b.add("ico", st, scale=(0.36, 0.38, 0.34), loc=(0, 0, -0.72), sub=1, jitter=0.04, vary=0.09)
        b.lys(b.add("ico", c, scale=(0.4, 0.42, 0.44), loc=(0, -0.06, -1.1), sub=1, jitter=0.05, vary=0.14))
        for k in range(4):
            kristallstav(b, c, 0.09, 0.42, (-0.24 + k * 0.16, -0.36, -1.15), (1.45, 0, 0))
        parts.append(b.obj("arm" + side, (x, 0, 2.0), ao=0.5, ground=False))
    return model("crystalboss", parts)


def titan():
    """Titanen (bana 130): gudastaty i vit marmor och guld, solgloria, lång mantel, solsköld och glödande svärd."""
    st, dk, gold, glow, red = "#f1ebdc", "#b6aa92", "#eebc3c", "#ffdf6a", "#cc3a2e"
    parts = []
    b = B(111)
    for x in (-0.5, 0.5):
        b.cbox(st, (0.52, 0.56, 0.8), loc=(x, 0, 0.8), bev=0.1, taper=1.14); b.cbox(gold, (0.6, 0.86, 0.3), loc=(x, -0.1, 0.16), bev=0.09); b.cbox(gold, (0.5, 0.2, 0.62), loc=(x, -0.27, 0.62), bev=0.07)
        b.lys(b.add("ico", glow, scale=(0.09, 0.05, 0.12), loc=(x, -0.39, 0.68), vary=0)); b.add("ico", gold, scale=(0.2, 0.16, 0.2), loc=(x, -0.27, 1.0), sub=1, vary=0.03)
    for k in range(7):     # kjol av guldkantade remmar
        a = -1.2 + k * 0.4
        b.cbox(red, (0.26, 0.09, 0.56), loc=(math.sin(a) * 0.76, -math.cos(a) * 0.5, 0.98), rot=(0.1, 0, a), bev=0.02); b.cbox(gold, (0.27, 0.11, 0.09), loc=(math.sin(a) * 0.76, -math.cos(a) * 0.51, 0.72), rot=(0.1, 0, a), bev=0.02)
    b.cbox(gold, (1.44, 0.98, 0.28), loc=(0, 0, 1.36), bev=0.08); b.cbox(glow, (0.34, 0.08, 0.24), loc=(0, -0.5, 1.36), bev=0.06, glow=True)
    b.cbox(st, (1.5, 0.95, 1.2), loc=(0, 0, 2.05), bev=0.17, taper=1.26)
    for x in (-1, 1):      # muskulös bröstplåt i marmor med guldkant
        b.cbox(mix(st, "#ffffff", 0.4), (0.68, 0.18, 0.46), loc=(x * 0.37, -0.52, 2.32), bev=0.1)
        for k in range(2):
            b.cbox(st, (0.3, 0.12, 0.2), loc=(x * 0.18, -0.49, 1.93 - k * 0.24), bev=0.06)
    b.cbox(gold, (1.62, 1.04, 0.14), loc=(0, 0, 2.62), bev=0.05)
    b.lys(b.add("ico", glow, scale=(0.2, 0.1, 0.2), loc=(0, -0.6, 2.32), vary=0))
    for k in range(8):
        a = k * TAU / 8
        b.add("cone", gold, seg=4, r1=0.06, r2=0, depth=0.22, loc=(math.cos(a) * 0.22, -0.6, 2.32 + math.sin(a) * 0.22), rot=(0, math.pi / 2 - a, 0), vary=0.02)
    flik(b, [[((j - 4) * 0.22 * w, 0.58 + (0.12 if j % 2 else 0) + d, z) for j in range(9)] for w, d, z in ((0.95, 0, 2.66), (1.05, 0.12, 1.7), (1.25, 0.28, 0.8), (1.35, 0.42, 0.12))], red)
    b.add("cyl", st, seg=8, r1=0.26, depth=0.2, loc=(0, 0, 2.66), vary=0.02)
    b.add("ico", st, scale=(0.42, 0.42, 0.5), loc=(0, -0.05, 3.18), sub=2, vary=0.03); b.add("cone", mix(st, "#ffffff", 0.4), seg=4, r1=0.09, r2=0.02, depth=0.26, loc=(0, -0.45, 3.06), rot=(0.12, 0, 0.785), vary=0.01)
    for k in range(6):     # marmorskägg i lockar
        b.add("ico", dk if k % 2 else st, scale=(0.13, 0.13, 0.18), loc=(-0.27 + k * 0.108, -0.36 + abs(k - 2.5) * 0.05, 2.82 + abs(k - 2.5) * 0.05), sub=1, vary=0.04)
    for x in (-1, 1):
        b.lys(b.add("box", "#fff0a0", scale=(0.16, 0.04, 0.07), loc=(x * 0.16, -0.45, 3.24), rot=(0, x * -0.2, 0), vary=0)); b.cbox(st, (0.24, 0.08, 0.07), loc=(x * 0.17, -0.45, 3.33), rot=(0, x * -0.25, 0), bev=0.02)
    b.add("cyl", gold, seg=14, r1=0.47, r2=0.52, depth=0.2, loc=(0, -0.02, 3.42), vary=0.03)
    for k in range(15):    # solgloria bakom huvudet
        a = -1.75 + k * 0.25; L = 0.95 if k % 2 == 0 else 0.6
        b.add("cone", gold if k % 2 == 0 else glow, seg=4, r1=0.09, r2=0.0, depth=L, loc=(math.sin(a) * 0.6, 0.26, 3.25 + math.cos(a) * 0.6), rot=(0, a, 0), vary=0.03)
    b.add("cyl", gold, seg=20, r1=0.66, depth=0.07, loc=(0, 0.29, 3.25), rot=R90, center=True, vary=0.03)
    b.lys(b.add("cyl", glow, seg=20, r1=0.55, depth=0.04, loc=(0, 0.24, 3.25), rot=R90, center=True, vary=0.02))
    parts.append(b.obj("body", (0, 0, 0), ao=0.9))
    for side, x in (("L", 1.35), ("R", -1.35)):
        s = 1 if side == "L" else -1
        b = B(112)
        for k in range(3):     # axelplåtar i lager
            b.dome(gold if k % 2 == 0 else st, (0.52 - k * 0.05, 0.5, 0.36), loc=(s * k * 0.05, 0, 0.12 - k * 0.15), sub=2, lo=0.0)
        b.cbox(st, (0.42, 0.44, 0.6), loc=(0, 0, -0.42), bev=0.11); b.cbox(gold, (0.5, 0.52, 0.44), loc=(0, 0, -0.88), bev=0.09); b.cbox(red, (0.52, 0.54, 0.08), loc=(0, 0, -0.88), bev=0.03)
        b.cbox(st, (0.36, 0.4, 0.3), loc=(0, -0.04, -1.22), bev=0.09)
        if side == "R":
            b.cbox("#8a3a26", (0.12, 0.5, 0.12), loc=(0, -0.05, -1.25), bev=0.03); b.add("ico", gold, scale=0.13, loc=(0, 0.26, -1.25), sub=1, vary=0.02)
            b.cbox(gold, (0.74, 0.16, 0.18), loc=(0, -0.36, -1.25), bev=0.05); b.lys(b.add("ico", glow, scale=0.1, loc=(0, -0.4, -1.15), vary=0))
            v = b.poly([(-0.16, -0.42, -1.25), (0, -0.42, -1.18), (0.16, -0.42, -1.25), (0, -0.42, -1.32), (-0.19, -2.35, -1.25), (0, -2.35, -1.2), (0.19, -2.35, -1.25), (0, -2.35, -1.3), (0, -2.95, -1.25)],
                       [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)], "#ffe9a4", vary=0.1); b.lys(v)
        else:
            rt = (math.pi / 2, 0, 0.2)
            b.add("cyl", gold, seg=16, r1=0.82, depth=0.1, loc=(0.2, -0.3, -0.8), rot=rt, vary=0.03); b.add("cyl", st, seg=16, r1=0.66, depth=0.06, loc=(0.2, -0.4, -0.8), rot=rt, vary=0.03)
            for k in range(12):
                a = k * TAU / 12
                b.add("box", gold, scale=(0.09, 0.05, 0.34), loc=(0.2 + math.cos(a) * 0.44, -0.47 + math.cos(a) * 0.09, -0.8 + math.sin(a) * 0.44), rot=(0, math.pi / 2 - a, 0.2), vary=0.02)
            b.lys(b.add("cyl", glow, seg=12, r1=0.27, r2=0.18, depth=0.12, loc=(0.2, -0.45, -0.8), rot=rt, vary=0.02))
        parts.append(b.obj("arm" + side, (x, 0, 2.7), ao=0.5, ground=False))
    return model("titan", parts)


# ---------------------------------------------------------------- platserna: en uppsättning saker per bana

def cactus(name, seed):
    b = B(seed); r = b.rnd
    g, g2 = "#5fa24a", "#3f7c3a"
    h = r.uniform(2.5, 3.4)

    def stam(x, y, z, rad, hh):     # räfflad stam: varannan yta ljus, med kupol och taggar
        for k in range(8):
            a0, a1 = k * TAU / 8, (k + 1) * TAU / 8
            am = (a0 + a1) / 2
            for u, w, c, r0, r1 in ((a0, am, g, rad * 0.86, rad), (am, a1, g2, rad, rad * 0.86)):
                p = [(x + math.cos(u) * r0, y + math.sin(u) * r0), (x + math.cos(w) * r1, y + math.sin(w) * r1)]
                b.poly([(*p[0], z), (*p[1], z), (*p[1], z + hh), (*p[0], z + hh)], [(0, 1, 2, 3)], c, vary=0.05)
        b.dome(g, (rad * 0.98, rad * 0.98, rad * 0.8), loc=(x, y, z + hh), sub=2, lo=0, vary=0.05, top="#86c466")
        for k in range(int(hh * 4)):
            a = r.randint(0, 7) * TAU / 8 + TAU / 16
            b.add("cone", "#f5ecc8", seg=3, r1=0.025, r2=0, depth=0.12, loc=(x + math.cos(a) * rad, y + math.sin(a) * rad, z + r.uniform(0.1, hh)), rot=(-math.sin(a) * 1.4, math.cos(a) * 1.4, 0), vary=0)
    stam(0, 0, 0, 0.36, h)
    for side in (-1, 1):
        z = r.uniform(0.9, h - 1.0)
        b.add("cyl", g2, seg=8, r1=0.2, depth=0.62, loc=(side * 0.25, 0, z), rot=(0, side * math.pi / 2, 0), vary=0.05)
        b.add("ico", g2, scale=0.23, loc=(side * 0.86, 0, z), sub=1, vary=0.05)
        stam(side * 0.86, 0, z, 0.21, r.uniform(0.7, 1.2))
    for k in range(4):
        a = k * TAU / 4
        b.add("cone", "#ff8fb4" if k % 2 else "#ffc2d4", seg=5, r1=0.03, r2=0.12, depth=0.18, loc=(math.cos(a) * 0.14, math.sin(a) * 0.14, h + 0.22), rot=(-math.sin(a) * 0.6, math.cos(a) * 0.6, 0), vary=0.04)
    b.add("ico", "#d9b26a", scale=(0.6, 0.5, 0.12), loc=(0, 0, 0.02), sub=1, jitter=0.04, vary=0.06)
    return model(name, b.obj(name, ao=0.7))


def rock(name, seed, col, top=None, sx=1.6, sz=1.0, extra=None):
    """Klippa: tre block med kantiga ytor, ljus topp och småsten runt om."""
    b = B(seed); r = b.rnd
    for (x, y, s) in ((0, 0, 1.0), (0.85, 0.25, 0.6), (-0.7, 0.45, 0.45)):
        b.add("ico", mix(col, "#2a2438", 0.08), scale=(sx * s, sx * 0.8 * s, sz * s * 1.15), loc=(sx * x, sx * y, sz * s * 0.42), sub=2, jitter=0.075 * sx * s, vary=0.09, top=top, rot=(0, 0, r.uniform(0, 3)))
    for k in range(5):
        a = r.uniform(0, TAU); q = r.uniform(0.12, 0.26)
        b.add("ico", col, scale=q, loc=(math.cos(a) * sx * 1.45, math.sin(a) * sx * 1.2, q * 0.4), sub=1, jitter=0.04, vary=0.1, top=top)
    if extra:
        for k in range(4):
            a = r.uniform(0, TAU)
            b.add("ico", extra, scale=(sx * 0.3, sx * 0.26, 0.1), loc=(math.cos(a) * sx * 0.4, math.sin(a) * sx * 0.3, sz * 1.25), sub=1, jitter=0.04, vary=0.08)
    return model(name, b.obj(name, ao=0.9))


def dune():
    b = B(401)
    b.dome("#dcb676", (9, 5, 2.6), sub=3, lo=-0.1, vary=0.03, top="#fbe3b0")
    b.dome("#dcb676", (5.5, 3.4, 1.7), loc=(6.5, 2.4, 0), sub=2, lo=-0.1, vary=0.03, top="#fbe3b0")
    b.dome("#d4ac6c", (4.5, 3, 1.2), loc=(-6.5, -1.6, 0), sub=2, lo=-0.1, vary=0.03, top="#f6daa4")
    return model("dune", b.obj("dune", ao=3))


def mesa():
    """Taffelberg med lager i flera röda toner, rasbrant och ett fristående torn."""
    b = B(402)
    cols = ["#b85c38", "#d98654", "#a64c30", "#e29a64", "#c26a40", "#edb07a"]
    b.add("cone", "#c98450", seg=11, r1=19, r2=11.5, depth=5.5, jitter=0.7, vary=0.06, top="#b5663e")
    z = 4.0
    for i, c in enumerate(cols):
        w = 12.6 - i * 0.55 - (0.7 if i % 2 else 0); hh = 2.0 if i % 2 else 3.2
        b.add("cyl", c, seg=11, r1=w, r2=w - 0.5, depth=hh, loc=(0, 0, z), jitter=0.4, vary=0.06); z += hh
    b.add("cyl", "#f2c08a", seg=11, r1=9.2, r2=8.4, depth=0.7, loc=(0, 0, z - 0.1), jitter=0.3, vary=0.04)
    z = 0
    for i in range(6):
        w = 3.4 - i * 0.32
        b.add("cyl", cols[i % 6], seg=8, r1=w, r2=w - 0.3, depth=2.3, loc=(20, 5, z), jitter=0.3, vary=0.06); z += 2.2
    return model("mesa", b.obj("mesa", ao=6))


def pine_snow(name, seed):
    """Gran: fem grenvarv med flikig kant, och snö som ligger på varje varv."""
    b = B(seed); r = b.rnd
    h = r.uniform(4.8, 7)
    b.add("cyl", "#6b4a34", seg=7, r1=0.27, r2=0.2, depth=1.3, vary=0.06)
    n = 5
    for i in range(n):
        z0 = 0.85 + i * h * 0.165; rr = (1.75 - i * 0.31) * h / 6; zt = z0 + h * 0.3; off = r.uniform(0, 1)
        m = 9
        for k in range(m):
            a = off + k * TAU / m; da = TAU / m / 2
            P = [(math.cos(a - da) * rr * 0.72, math.sin(a - da) * rr * 0.72, z0 + 0.16), (math.cos(a) * rr, math.sin(a) * rr, z0 - 0.12), (math.cos(a + da) * rr * 0.72, math.sin(a + da) * rr * 0.72, z0 + 0.16), (0, 0, zt)]
            b.poly(P, [(0, 1, 3)], "#2f6a50", vary=0.1); b.poly(P, [(1, 2, 3)], "#24563f", vary=0.1)
            b.poly([P[0], P[1], P[2], (0, 0, z0 + 0.1)], [(1, 0, 3), (2, 1, 3)], "#193d30", vary=0.05)
            s = r.uniform(0.62, 0.88); q = lambda p, t: tuple(p[j] * t + P[3][j] * (1 - t) + (0.05 if j == 2 else 0) for j in range(3))
            b.poly([q(P[0], s * 0.8), q(P[1], s), q(P[2], s * 0.8), (0, 0, zt + 0.05)], [(0, 1, 3), (1, 2, 3)], "#f7fbff", vary=0.03)
    b.dome("#f4f9ff", (1.0, 0.95, 0.2), sub=1, lo=-0.1, vary=0.02)
    return model(name, b.obj(name, ao=0.9, power=0.8))


def mountain(name, seed, col, top):
    """Alptopp i flera facetter: mörk klippa nedtill, isblå skugga och snökappa med tandad kant."""
    b = B(seed); r = b.rnd
    for (x, y, R, H) in ((0, 0, 26, 36), (16, 7, 17, 23), (-15, 5, 15, 19)):
        ring = []
        for t in (0, 0.38, 0.62, 0.82):
            ring.append([(x + math.cos(k * TAU / 10 + t) * R * (1 - t) * r.uniform(0.86, 1.14), y + math.sin(k * TAU / 10 + t) * R * (1 - t) * r.uniform(0.86, 1.14), H * t + (r.uniform(-0.05, 0.05) * H if t else 0)) for k in range(10)])
        tp = (x, y, H)
        for i in range(3):
            for k in range(10):
                p, q = ring[i], ring[i + 1]; k2 = (k + 1) % 10
                c = [col, mix(col, "#a9bbd2", 0.35), top][i]
                c2 = [mix(col, "#2c3a52", 0.25), top if k % 3 else col, mix(top, "#a9c4e4", 0.4)][i]
                b.poly([p[k], p[k2], q[k2], q[k]], [(0, 1, 2)], c, vary=0.05); b.poly([p[k], p[k2], q[k2], q[k]], [(0, 2, 3)], c2, vary=0.05)
        for k in range(10):
            b.poly([ring[3][k], ring[3][(k + 1) % 10], tp], [(0, 1, 2)], top if k % 2 else mix(top, "#a9c4e4", 0.3), vary=0.02)
    return model(name, b.obj(name, ao=0))


def snowbank():
    """Snövall längs vägkanten, 4 m lång, med isbitar och en orange snökäpp."""
    b = B(411); r = b.rnd
    for k in range(5):
        b.dome("#dbe8f5", (0.5, 0.62, r.uniform(0.42, 0.6)), loc=(r.uniform(-0.05, 0.05), -0.4 - k * 0.8, 0.0), sub=2, lo=-0.1, vary=0.03, top="#ffffff")
    for k in range(3):
        b.add("ico", "#b9dcf5", scale=(0.12, 0.15, 0.12), loc=(-0.45, -0.7 - k * 1.2, 0.05), sub=1, jitter=0.02, vary=0.06)
    for i in range(4):
        b.add("cyl", "#ff7a2a" if i % 2 == 0 else "#fff6e8", seg=6, r1=0.05, depth=0.35, loc=(0.15, -2.0, 0.3 + i * 0.35), vary=0.02)
    return model("rail_snow", b.obj("rail_snow", ao=0.5))


def stone_rail(name, col, seed, glow=None):
    """Stenmur av huggna block i två lager, med glödande fogar i vulkanen."""
    b = B(seed); r = b.rnd
    if glow:
        b.lys(b.add("box", glow, scale=(0.3, 3.9, 0.5), loc=(0, -2.0, 0.27), vary=0.03))
    for lag, (n, z, h, w) in enumerate(((3, 0.2, 0.4, 0.56), (4, 0.58, 0.32, 0.46))):
        L = 4.0 / n
        for k in range(n):
            b.cbox(mix(col, "#ffffff", r.uniform(0, 0.14)), (w * r.uniform(0.92, 1.06), L * 0.94, h), loc=(0, -(k + 0.5) * L, z), rot=(0, 0, r.uniform(-0.03, 0.03)), bev=0.07, vary=0.06)
    return model(name, b.obj(name, ao=0.45))


def wood_rail():
    """Bambustaket med rep och ett blad som sticker upp."""
    b = B(412); r = b.rnd
    for y in (-0.25, -1.6, -2.95):
        b.add("cyl", "#8a5c36", seg=7, r1=0.12, r2=0.1, depth=1.15, loc=(0, y, 0), vary=0.06); b.add("cone", "#c99a62", seg=7, r1=0.1, r2=0, depth=0.16, loc=(0, y, 1.15), vary=0.04)
        for z in (0.45, 0.88):
            b.add("cyl", "#e3c98e", seg=7, r1=0.135, depth=0.12, loc=(0, y, z - 0.06), vary=0.05)
    for z in (0.45, 0.88):
        b.add("cyl", "#b98a4e", seg=7, r1=0.075, depth=4.0, loc=(-0.05, -2.0, z), rot=R90, center=True, vary=0.05)
        for k in range(4):
            b.add("cyl", "#8f6636", seg=7, r1=0.086, depth=0.05, loc=(-0.05, -0.6 - k * 0.95, z), rot=R90, center=True, vary=0.03)
    for k in range(5):
        a = r.uniform(-0.6, 0.6); y = -r.uniform(0.4, 3.6); L = r.uniform(0.5, 0.9)
        b.poly([(0.2, y - 0.09, 0), (0.2 + a * 0.4, y - 0.12, L * 0.6), (0.2 + a, y, L), (0.2 + a * 0.4, y + 0.12, L * 0.6), (0.2, y + 0.09, 0)], [(0, 1, 2, 3, 4)], "#5fb04a", vary=0.1)
        b.poly([(0.2, y - 0.09, 0), (0.2 + a * 0.4, y - 0.12, L * 0.6), (0.2 + a, y, L), (0.2 + a * 0.4, y + 0.12, L * 0.6), (0.2, y + 0.09, 0)], [(4, 3, 2, 1, 0)], "#4c9a3e", vary=0.1)
    return model("rail_wood", b.obj("rail_wood", ao=0.45))


def bridge_rail():
    """Broräcke: vit betongkant, runda stolpar, dubbla rör och en livboj."""
    b = B(413)
    b.cbox("#dfe6ee", (0.44, 4.0, 0.32), loc=(0, -2.0, 0.16), bev=0.06)
    b.add("box", "#2f86d8", scale=(0.02, 4.0, 0.1), loc=(-0.225, -2.0, 0.17), vary=0.02)
    for k in range(4):
        b.add("cyl", "#f7fafd", seg=6, r1=0.055, depth=0.85, loc=(0, -0.5 - k, 0.25), vary=0.02); b.add("cyl", "#8fa3b8", seg=6, r1=0.09, depth=0.07, loc=(0, -0.5 - k, 0.32), vary=0.02)
    b.add("cyl", "#ffffff", seg=7, r1=0.08, depth=4.0, loc=(0, -2.0, 1.1), rot=R90, center=True, vary=0.02)
    b.add("cyl", "#c9d6e4", seg=6, r1=0.045, depth=4.0, loc=(0, -2.0, 0.72), rot=R90, center=True, vary=0.02)
    for k in range(10):
        a0, a1 = k * TAU / 10, (k + 1) * TAU / 10; a = (a0 + a1) / 2
        b.add("box", "#ff5a3c" if k % 5 < 3 else "#ffffff", scale=(0.1, 0.17, 0.1), loc=(-0.12, -2.0 + math.cos(a) * 0.24, 0.72 + math.sin(a) * 0.24), rot=(a + math.pi / 2, 0, 0), vary=0.02)
    return model("rail_bridge", b.obj("rail_bridge", ao=0.45))


def blad(b, x, y, z, a, L, w, c, fall=0.5, n=4, seg_v=0.28):
    """Palmblad: båge med mittnerv, två sidor som lutar som ett tak."""
    pr = None
    for i in range(n + 1):
        t = i / n; R = L * t; zz = z + math.sin(t * 2.2) * L * 0.16 - t * t * L * fall
        ww = w * math.sin(min(1, t * 1.15 + 0.12) * math.pi) ** 0.7 if i < n else 0.02
        c0 = (x + math.cos(a) * R, y + math.sin(a) * R, zz); nx, ny = -math.sin(a), math.cos(a)
        cur = (c0, (c0[0] + nx * ww, c0[1] + ny * ww, zz - ww * seg_v), (c0[0] - nx * ww, c0[1] - ny * ww, zz - ww * seg_v))
        if pr:
            for s, cc in ((1, mix(c, "#e6ff9a", 0.16)), (2, mix(c, "#0e3a2a", 0.12))):
                q = [pr[0], cur[0], cur[s], pr[s]]
                b.poly(q, [(0, 1, 2, 3)], cc, vary=0.06); b.poly([(p[0], p[1], p[2] - 0.02) for p in q], [(3, 2, 1, 0)], mix(c, "#0e3a2a", 0.4), vary=0.05)
        pr = cur


def palm(name, seed, b=None, at=(0, 0, 0)):
    own = b is None
    if own:
        b = B(seed)
    r = b.rnd; x, y, z = at
    h = r.uniform(4.6, 6.4); bend = r.uniform(0.5, 1.2); n = 8
    for i in range(n):
        t = i / n
        b.add("cyl", "#b98f5e" if i % 2 else "#9a7146", seg=7, r1=0.2 - t * 0.05, r2=0.25 - t * 0.07, depth=h / n + 0.04, loc=(x + bend * t * t, y, z + t * h), rot=(0, bend * 0.3 * t, 0), vary=0.05)
    tx, tz = x + bend, z + h
    for k in range(9):
        blad(b, tx, y, tz, k * TAU / 9 + r.uniform(-0.15, 0.15), r.uniform(1.9, 2.6), 0.33, "#4aa544" if k % 2 else "#5fbb4c", fall=r.uniform(0.4, 0.62))
    for k in range(3):
        a = k * TAU / 3
        b.add("ico", "#7a4e2c", scale=0.17, loc=(tx + math.cos(a) * 0.2, y + math.sin(a) * 0.2, tz - 0.22), sub=1, vary=0.06)
    if own:
        b.dome("#3f7f35", (0.7, 0.7, 0.2), sub=1, lo=-0.1, vary=0.08)
        return model(name, b.obj(name, ao=0.9, power=0.8))


def bush(name, seed, col, blom=("#ff6f91", "#ffd35a")):
    """Buske med blad i flera toner och tropiska blommor."""
    b = B(seed); r = b.rnd
    for k in range(5):
        a = k * TAU / 5
        b.add("ico", col, scale=r.uniform(0.55, 0.85), loc=(math.cos(a) * 0.62, math.sin(a) * 0.62, 0.42), sub=2, jitter=0.07, vary=0.13, top=mix(col, "#d8f27a", 0.35))
    b.add("ico", mix(col, "#d8f27a", 0.15), scale=0.85, loc=(0, 0, 0.85), sub=2, jitter=0.08, vary=0.13, top=mix(col, "#e6ff9a", 0.45))
    for k in range(7):
        a = r.uniform(0, TAU); el = r.uniform(0.2, 1.2); p = (math.cos(a) * math.cos(el) * 1.1, math.sin(a) * math.cos(el) * 1.1, 0.72 + math.sin(el) * 0.9)
        b.add("cone", r.choice(blom), seg=5, r1=0.03, r2=0.14, depth=0.13, loc=p, rot=(-math.sin(a) * (1.5 - el), math.cos(a) * (1.5 - el), 0), vary=0.05)
    return model(name, b.obj(name, ao=0.6))


def jungle_tree(name, seed):
    """Djungelträd: vriden stam, brädrötter, krona i tre skikt, lianer med blad och en orkidé."""
    b = B(seed); r = b.rnd
    h = r.uniform(7.2, 9.6)
    for i in range(4):
        b.add("cyl", "#7a583c" if i % 2 else "#6a4b34", seg=8, r1=0.62 - i * 0.07, r2=0.56 - i * 0.07, depth=h / 4 + 0.05, loc=(math.sin(i * 1.3) * 0.1, math.cos(i * 1.3) * 0.1, i * h / 4), rot=(0, 0, i * 0.3), vary=0.07)
    for k in range(5):
        a = k * TAU / 5 + 0.4; c, s = math.cos(a), math.sin(a)
        for t in (-0.07, 0.07):
            P = [(c * 0.35 - s * t, s * 0.35 + c * t, 2.2), (c * 0.35 - s * t, s * 0.35 + c * t, 0), (c * 1.55, s * 1.55, 0)]
            b.poly(P, [(0, 1, 2) if t > 0 else (2, 1, 0)], "#6a4b34", vary=0.06)
    for k in range(3):     # grenar
        a = k * TAU / 3 + 0.2
        b.add("cyl", "#6a4b34", seg=6, r1=0.22, r2=0.12, depth=2.3, loc=(0, 0, h - 1.7), rot=(-math.sin(a) * 0.95, math.cos(a) * 0.95, 0), vary=0.06)
    gr = ["#2f7a38", "#3f9040", "#2a6a3a", "#56a644"]
    for k in range(8):
        a = k * TAU / 7; R = 1.9 if k < 7 else 0; z = h + (0.1 if k < 7 else 1.3) + r.uniform(-0.35, 0.35); c = r.choice(gr)
        s = r.uniform(1.4, 1.95)
        b.add("ico", c, scale=(s, s, s * 0.68), loc=(math.cos(a) * R, math.sin(a) * R, z), sub=2 if k == 7 else 1, jitter=0.17, vary=0.1, top=mix(c, "#c8ee6a", 0.42))
    for k in range(5):
        a = r.uniform(0, TAU); R = r.uniform(1.2, 2.2); L = r.uniform(2, 4); x, y = math.cos(a) * R, math.sin(a) * R
        b.add("box", "#4c8a34", scale=(0.05, 0.05, L), loc=(x, y, h - 0.5 - L / 2), vary=0.06)
        for j in range(3):
            b.add("ico", "#6fbf4a", scale=(0.16, 0.1, 0.05), loc=(x + 0.1 * (-1) ** j, y, h - 1 - j * L / 3.4), sub=1, vary=0.08)
        b.add("cone", "#ff8fd0" if k % 2 else "#ffd35a", seg=5, r1=0.14, r2=0.03, depth=0.16, loc=(x, y, h - 0.6 - L), vary=0.04)
    return model(name, b.obj(name, ao=1.6))


def lava_rock(name, seed):
    """Basalt i sexkantiga pelare med glödande lava i mitten."""
    b = B(seed); r = b.rnd
    b.lys(b.add("ico", "#ff7a1e", scale=(1.25, 1.05, 0.5), loc=(0, 0, 0.12), sub=2, vary=0.16, top="#ffd04a"))
    for k in range(11):
        a = r.uniform(0, TAU); R = 0.35 + (k % 4) * 0.36; hh = max(0.35, 1.9 - R * 1.0 + r.uniform(-0.4, 0.5)); q = r.uniform(0.27, 0.4)
        b.add("cyl", "#4a4048", seg=6, r1=q, depth=hh, loc=(math.cos(a) * R, math.sin(a) * R * 0.85, 0), rot=(r.uniform(-0.09, 0.09), r.uniform(-0.09, 0.09), r.uniform(0, 1)), vary=0.12, top="#74646a")
    for k in range(4):
        a = r.uniform(0, TAU); b.lys(b.add("ico", "#ff9a2e", scale=r.uniform(0.06, 0.13), loc=(math.cos(a) * 1.5, math.sin(a) * 1.3, 0.06), sub=1, vary=0.1))
    return model(name, b.obj(name, ao=0.7))


def volcano():
    """Vulkanen: åsar och raviner, glödande krater och lavafloder som följer sluttningen ända ner."""
    b = B(421); r = b.rnd
    N, T = 18, (0, 0.25, 0.5, 0.75, 1.0)
    R = [[(40 * (1 - t) ** 1.25 + 9 * t) * (1 + (0.10 if k % 2 else -0.08) * (1 - t * 0.6)) * r.uniform(0.96, 1.04) for k in range(N)] for t in T]
    P = [[(math.cos(k * TAU / N) * R[i][k], math.sin(k * TAU / N) * R[i][k], 36 * t + (r.uniform(-1, 1) if 0 < i < 4 else 0)) for k in range(N)] for i, t in enumerate(T)]
    for i in range(4):
        for k in range(N):
            k2 = (k + 1) % N; c = mix("#3d2f33", "#6a4c46", i / 3); lava = k in (1, 5, 9, 12, 15) and i >= (0 if k % 4 == 1 else 1)
            v = b.poly([P[i][k], P[i][k2], P[i + 1][k2], P[i + 1][k]], [(0, 1, 2), (0, 2, 3)], c, vary=0.1)
            if lava:
                m = lambda j, q: tuple(P[j][k][n] * (0.68 if q else 0.36) + P[j][k2][n] * (0.32 if q else 0.64) + (0.35 if n == 2 else 0) + (P[j][k][n] * 0.012 if n < 2 else 0) for n in range(3))
                b.lys(b.poly([m(i, 1), m(i, 0), m(i + 1, 0), m(i + 1, 1)], [(0, 1, 2), (0, 2, 3)], "#ff7a1e" if i < 2 else "#ffb03a", vary=0.1))
    b.lys(b.add("cyl", "#ffb43a", seg=N, r1=8.4, depth=0.5, loc=(0, 0, 34.6), vary=0.12))
    for k in range(N):
        a = k * TAU / N; b.add("ico", "#57403f", scale=(2.0, 2.0, r.uniform(1.2, 2.4)), loc=(math.cos(a) * 9.2, math.sin(a) * 9.2, 36), sub=1, jitter=0.3, vary=0.1)
    for k, (z, s) in enumerate(((40, 4.5), (46, 6.5), (53, 8.5))):   # rökpelare
        b.add("ico", mix("#8a5a4a", "#6a545a", k / 2), scale=(s, s, s * 0.75), loc=(k * 2.5, k * 1.0, z), sub=2, jitter=0.4, vary=0.06, top="#a88078")
    return model("volcano", b.obj("volcano", ao=5, power=0.8))


def island():
    """Ö: sandstrand med skumkant, gröna kullar, klippa, två palmer, brygga och parasoll."""
    b = B(431)
    b.add("cyl", "#e8fbff", seg=16, r1=1, depth=0.1, scale=(7.0, 5.4, 1), loc=(0, 0, 0.32), jitter=0.12, vary=0.02)
    b.add("cyl", "#86dbe6", seg=16, r1=1, depth=0.1, scale=(8.4, 6.6, 1), loc=(0, 0, 0.2), jitter=0.14, vary=0.03)
    b.dome("#eed596", (6, 4.5, 1.4), sub=3, lo=-0.05, vary=0.03, top="#fff0c2")
    b.add("ico", "#58ab4c", scale=(3.4, 2.6, 1.5), loc=(0.7, 0.3, 0.7), sub=2, jitter=0.16, vary=0.09, top="#a4dc62"); b.add("ico", "#4a9a48", scale=(1.8, 1.6, 1.3), loc=(2.6, 1.2, 0.8), sub=2, jitter=0.12, vary=0.09, top="#8fd05a")
    b.add("ico", "#9a8f86", scale=(1.1, 0.9, 1.3), loc=(-3.4, 1.6, 0.7), sub=1, jitter=0.18, vary=0.09, top="#cfc4b6")
    palm(None, 0, b=b, at=(-1.2, 0.6, 1.4)); palm(None, 0, b=b, at=(1.6, -0.8, 1.6))
    for k in range(5):
        b.cbox("#b98a56", (0.7, 0.32, 0.1), loc=(-3.0, -3.6 - k * 0.4, 0.75), bev=0.02, vary=0.08)
    for y in (-3.8, -5.2):
        for x in (-3.3, -2.7):
            b.add("cyl", "#8a6038", seg=5, r1=0.07, depth=1.3, loc=(x, y, -0.2), vary=0.04)
    b.add("cyl", "#f7f3e6", seg=5, r1=0.04, depth=1.5, loc=(2.6, -2.7, 1.0), vary=0.02)
    for k in range(8):
        a0, a1 = k * TAU / 8, (k + 1) * TAU / 8
        b.poly([(2.6, -2.7, 2.75), (2.6 + math.cos(a0) * 0.95, -2.7 + math.sin(a0) * 0.95, 2.3), (2.6 + math.cos(a1) * 0.95, -2.7 + math.sin(a1) * 0.95, 2.3)], [(0, 1, 2)], "#ff5a4a" if k % 2 else "#fffaf0", vary=0.02)
    return model("island", b.obj("island", ao=1.4, power=0.8))


def lighthouse():
    """Fyr på klippor: randigt torn, balkong, glödande lykta, dörr och fönster."""
    b = B(432); r = b.rnd
    b.add("cyl", "#e8fbff", seg=14, r1=4.3, depth=0.1, loc=(0, 0, 0.38), jitter=0.15, vary=0.02)
    for k in range(7):
        a = k * TAU / 7; b.add("ico", "#8d8a92", scale=(r.uniform(1.2, 1.8), r.uniform(1.2, 1.8), r.uniform(0.9, 1.5)), loc=(math.cos(a) * 2.1, math.sin(a) * 2.1, 0.3), sub=1, jitter=0.2, vary=0.09, top="#c9c4c8")
    b.add("cyl", "#a8a4ac", seg=10, r1=2.1, r2=1.8, depth=1.6, vary=0.05)
    for i in range(6):
        b.add("cyl", "#fbfaf5" if i % 2 == 0 else "#d8402f", seg=14, r1=1.3 - i * 0.1, r2=1.2 - i * 0.1, depth=1.65, loc=(0, 0, 1.4 + i * 1.6), vary=0.025)
    b.cbox("#6b4630", (0.6, 0.2, 1.1), loc=(0, -1.25, 1.95), bev=0.05)
    for z in (4.2, 7.4):
        b.cbox("#33465e", (0.32, 0.2, 0.5), loc=(0, -1.12 + (z - 4) * 0.06, z), bev=0.04)
    b.add("cyl", "#4a5668", seg=14, r1=1.15, depth=0.22, loc=(0, 0, 11.0), vary=0.02); b.add("cyl", "#e6eaf0", seg=14, r1=1.12, r2=1.12, depth=0.07, loc=(0, 0, 11.6), vary=0.01)
    for k in range(7):
        a = k * TAU / 7; b.add("cyl", "#e6eaf0", seg=4, r1=0.04, depth=0.5, loc=(math.cos(a) * 1.07, math.sin(a) * 1.07, 11.15), vary=0)
    b.lys(b.add("cyl", "#ffe98a", seg=10, r1=0.62, depth=1.15, loc=(0, 0, 11.2), vary=0.06))
    for k in range(5):
        a = k * TAU / 5; b.add("box", "#4a5668", scale=(0.08, 0.08, 1.15), loc=(math.cos(a) * 0.64, math.sin(a) * 0.64, 11.78), vary=0)
    b.add("cone", "#d8402f", seg=12, r1=0.95, r2=0.08, depth=0.95, loc=(0, 0, 12.35), vary=0.05); b.add("ico", "#f2c94a", scale=0.14, loc=(0, 0, 13.35), vary=0)
    return model("lighthouse", b.obj("lighthouse", ao=0.9))


def boat():
    """Segelbåt med rundat skrov, blå rand, däck, sittbrunn och två buktande segel."""
    b = B(433)
    st = [(-2.3, 0.0, 0.9), (-1.5, 0.55, 0.82), (0, 0.8, 0.75), (1.3, 0.72, 0.78), (2.0, 0.55, 0.82)]
    for i in range(4):
        (y0, w0, h0), (y1, w1, h1) = st[i], st[i + 1]
        for s in (-1, 1):
            f = (0, 1, 2, 3) if s > 0 else (3, 2, 1, 0)
            b.poly([(s * w0 * 0.55, y0 * 0.88, -0.2), (s * w1 * 0.55, y1 * 0.95, -0.2), (s * w1 * 0.86, y1, 0.3), (s * w0 * 0.86, y0 * 0.95, 0.3)], [f], "#2f78c8", vary=0.03)
            b.poly([(s * w0 * 0.86, y0 * 0.95, 0.3), (s * w1 * 0.86, y1, 0.3), (s * w1, y1, h1), (s * w0, y0, h0)], [f], "#fdfcf7", vary=0.02)
        b.poly([(-w0, y0, h0 - 0.03), (w0, y0, h0 - 0.03), (w1, y1, h1 - 0.03), (-w1, y1, h1 - 0.03)], [(0, 1, 2, 3)], "#d6a468", vary=0.05)
    b.poly([(-0.55, 2.0, 0.82), (0.55, 2.0, 0.82), (0.47, 1.98, 0.3), (0.3, 1.9, -0.2), (-0.3, 1.9, -0.2), (-0.47, 1.98, 0.3)], [(0, 1, 2, 3, 4, 5)], "#fdfcf7", vary=0.01)
    b.cbox("#fdfcf7", (0.75, 1.0, 0.35), loc=(0, 0.5, 0.92), bev=0.08); b.cbox("#33526e", (0.78, 0.5, 0.14), loc=(0, 0.5, 0.95), bev=0.03); b.cbox("#8a5a34", (0.7, 0.6, 0.12), loc=(0, 1.45, 0.82), bev=0.03)
    b.add("cyl", "#b98a56", seg=6, r1=0.06, r2=0.04, depth=5.2, loc=(0, -0.25, 0.7), vary=0.03); b.add("cyl", "#b98a56", seg=5, r1=0.045, depth=2.2, loc=(0, 0.85, 1.35), rot=R90, center=True, vary=0.03)
    for pts, c in (([(0, -0.18, 1.45), (0.28, 0.9, 1.5), (0, 1.9, 1.42), (0.24, 0.45, 3.3), (0, -0.18, 5.6)], "#fffdf5"), ([(0, -0.35, 4.9), (0.26, -1.05, 2.4), (0, -2.15, 1.05), (0.1, -0.9, 1.25), (0, -0.4, 1.35)], "#ff6a4a")):
        n = len(pts)
        fs = [(0, 1, 3), (1, 2, 3), (0, 3, 4), (2, 4, 3)] if n == 5 and c == "#fffdf5" else [(0, 1, 4), (1, 3, 4), (1, 2, 3)]
        b.poly(pts, fs, c, vary=0.03); b.poly([(x + 0.02, y, z) for x, y, z in pts], [f[::-1] for f in fs], c, vary=0.03)
    b.poly([(0, -0.25, 5.9), (0, 0.35, 5.75), (0, -0.25, 5.6)], [(0, 1, 2), (2, 1, 0)], "#ff5a4a", vary=0)
    return model("boat", b.obj("boat", ao=0.6))


# ---------------------------------------------------------------- värld 2: Kristallgrottan och Molnriket

def crystal(name, seed, cols):
    """Kristallkluster: slipade stavar i olika höjd runt en glödande kärna, i en sockel av sten."""
    b = B(seed); r = b.rnd
    b.add("ico", "#4a3f62", scale=(1.35, 1.15, 0.45), loc=(0, 0, 0.1), sub=2, jitter=0.1, vary=0.1, top="#6d5f8c")
    kristallstav(b, mix(cols[0], "#ffffff", 0.12), 0.44, r.uniform(3.8, 4.6), (0, 0, 0.1), (0.06, -0.05, 0), True)
    for k in range(8):
        a = k * TAU / 8 + r.uniform(-0.2, 0.2); t = r.uniform(0.22, 0.62); R = r.uniform(0.35, 0.75)
        kristallstav(b, r.choice(cols), r.uniform(0.17, 0.32), r.uniform(1.2, 2.9), (math.cos(a) * R, math.sin(a) * R, 0.12), (-math.sin(a) * t, math.cos(a) * t, r.uniform(0, 1)), k % 3 == 0)
    return model(name, b.obj(name, ao=1.0, power=0.8))


def stalagmite():
    b = B(481); r = b.rnd
    for (x, y, R, h) in ((0, 0, 1.0, 6.4), (1.1, 0.4, 0.7, 3.9), (-0.8, 0.7, 0.6, 3.0), (0.2, -1.0, 0.5, 2.0)):
        z = 0
        for i in range(5):
            t = i / 5; q = R * (1 - t) ** 1.1; hh = h / 5
            b.add("cyl", mix("#544768", "#8f7cae", t), seg=8, r1=q * 1.12, r2=max(0.03, R * (1 - t - 0.2) ** 1.1 * 0.98 if t < 0.8 else 0.03), depth=hh, loc=(x, y, z), jitter=0.05, vary=0.08); z += hh * 0.98
        b.lys(b.add("cyl", "#7fe8ff", seg=7, r1=R * 0.62, r2=R * 0.56, depth=0.1, loc=(x, y, h * 0.4), vary=0.03))
    for k in range(4):     # lysande svampar vid foten
        a = k * TAU / 4 + 0.6; x, y = math.cos(a) * 1.7, math.sin(a) * 1.5
        b.add("cyl", "#e8dcff", seg=5, r1=0.07, depth=0.35, loc=(x, y, 0), vary=0.03); b.lys(b.dome("#ff9af0" if k % 2 else "#7fe8ff", (0.26, 0.26, 0.2), loc=(x, y, 0.32), sub=1, lo=-0.1, vary=0.06))
    return model("stalagmite", b.obj("stalagmite", ao=1.0))


def crystal_rail():
    b = B(482)
    for k in range(4):
        b.cbox("#5a4d76", (0.5, 0.95, 0.36), loc=(0, -0.5 - k, 0.18), bev=0.08, vary=0.08)
        c = "#c08bff" if k % 2 == 0 else "#5aefff"
        kristallstav(b, c, 0.13, 0.95, (0, -0.5 - k, 0.3), (0, -0.12, 0), True)
        kristallstav(b, c, 0.08, 0.5, (0.02, -0.24 - k, 0.3), (0.35, 0.1, 0)); kristallstav(b, c, 0.08, 0.42, (-0.04, -0.76 - k, 0.3), (-0.35, -0.15, 0))
    return model("rail_crystal", b.obj("rail_crystal", ao=0.45))


def cloud(name, seed):
    """Moln: platt undersida i blålila, bullar som blir varmvita mot toppen."""
    b = B(seed); r = b.rnd
    for k in range(8):
        s = r.uniform(2.4, 4.0) * (1.25 if k < 2 else 1); x = (k - 3.5) * 2.1 if k > 1 else (k - 0.5) * 4
        b.dome("#c4d4f2", (s, s * 0.85, s * 0.68), loc=(x, r.uniform(-2, 2), 0), sub=2, lo=-0.4, vary=0.02, top="#fffaf0")
    return model(name, b.obj(name, ao=3.0, ground=False, power=0.45))


def sky_island():
    """Svävande ö: gräsmatta, klippa i lager nedåt, tempel med guldtak, träd och ett vattenfall."""
    b = B(491); r = b.rnd
    b.add("cyl", "#6cc052", seg=12, r1=5.2, r2=5.0, depth=0.6, loc=(0, 0, -0.35), jitter=0.2, vary=0.06, top="#a6e070")
    z, R = -0.3, 5.0
    for i, c in enumerate(("#a87a52", "#8f6646", "#b58a62", "#7c5842", "#9a7050")):
        b.add("cyl", c, seg=10, r1=R * 0.72, r2=R, depth=1.35, loc=(0, 0, z - 1.35), jitter=0.22, vary=0.08); z -= 1.3; R *= 0.7
    b.cbox("#fbf7ea", (2.6, 2.0, 0.3), loc=(-1.2, 1.2, 0.35), bev=0.06)
    for x in (-2.2, -1.2, -0.2):
        for y in (0.5, 1.9):
            b.add("cyl", "#fffdf5", seg=7, r1=0.14, depth=1.5, loc=(x, y, 0.5), vary=0.02)
    b.cbox("#fbf7ea", (2.7, 2.1, 0.2), loc=(-1.2, 1.2, 2.1), bev=0.05)
    b.poly([(-2.6, 0.1, 2.2), (0.2, 0.1, 2.2), (-1.2, 0.1, 3.1), (-2.6, 2.3, 2.2), (0.2, 2.3, 2.2), (-1.2, 2.3, 3.1)], [(0, 1, 2), (4, 3, 5), (0, 2, 5, 3), (1, 4, 5, 2)], "#f0b93a", vary=0.05)
    b.add("cyl", "#8a5c3a", seg=7, r1=0.3, r2=0.2, depth=2.0, loc=(2.2, -0.8, 0.2), vary=0.05)
    for (x, y, zz, s) in ((2.2, -0.8, 3.0, 1.5), (3.1, -0.4, 2.5, 1.0), (1.4, -1.3, 2.5, 1.0)):
        b.add("ico", "#ff9ec4", scale=(s, s, s * 0.8), loc=(x, y, zz), sub=2, jitter=0.1, vary=0.08, top="#ffd9e6")
    for x, y in ((-3.4, -1.0), (0.6, -3.2), (3.6, 1.8), (1.0, 3.6)):
        b.add("ico", "#4fae48", scale=0.7, loc=(x, y, 0.45), sub=1, jitter=0.07, vary=0.09, top="#9cdc5e")
    for j in range(5):     # vattenfallet
        y = -4.95 - j * 0.12; b.lys(b.poly([(-1.7, y, 0.2 - j * 1.5), (-0.7, y, 0.2 - j * 1.5), (-0.7 - 0.06 * j, y - 0.12, -1.3 - j * 1.5), (-1.7 + 0.06 * j, y - 0.12, -1.3 - j * 1.5)], [(0, 1, 2, 3), (3, 2, 1, 0)], mix("#8fe0ff", "#ffffff", j / 5), vary=0.04))
    return model("sky_island", b.obj("sky_island", ao=1.8, ground=False))


def airship():
    """Luftskepp: randig ballong i guld och rött, nos, fenor, gondol med fönster och propellrar."""
    b = B(492)
    N, L = 14, [(-6.2, 0.05), (-5.4, 0.95), (-3.8, 1.7), (-1.6, 2.1), (0.8, 2.1), (3.0, 1.75), (4.8, 1.05), (6.0, 0.35)]
    for i in range(len(L) - 1):
        for k in range(N):
            a0, a1 = k * TAU / N, (k + 1) * TAU / N; c = "#f4c23e" if k % 2 == 0 else "#d8463a"
            if i in (0, 6): c = "#fff4d6"
            q = lambda j, a: (math.cos(a) * L[j][1], L[j][0], 4.0 + math.sin(a) * L[j][1])
            b.poly([q(i, a0), q(i, a1), q(i + 1, a1), q(i + 1, a0)], [(3, 2, 1, 0)], c, vary=0.03)
    for y, R in ((-2.7, 1.98), (2.0, 2.0)):
        b.add("cyl", "#8a5c2a", seg=N, r1=R, depth=0.18, loc=(0, y, 4.0), rot=R90, center=True, vary=0.03)
    for rt in (0, 1, 2, 3):
        a = rt * math.pi / 2; c, s = math.cos(a), math.sin(a)
        P = [(c * 1.2, 4.2, 4 + s * 1.2), (c * 2.5, 5.6, 4 + s * 2.5), (c * 2.4, 6.6, 4 + s * 2.4), (c * 0.4, 5.9, 4 + s * 0.4)]
        b.poly(P, [(0, 1, 2, 3)], "#2f86d8", vary=0.03); b.poly([(x + s * 0.06, y, z + c * 0.06) for x, y, z in P], [(3, 2, 1, 0)], "#256fb8", vary=0.03)
    b.cbox("#8a5a34", (1.15, 3.0, 0.7), loc=(0, -0.2, 1.3), bev=0.16, vary=0.05); b.cbox("#e8b23a", (1.25, 3.1, 0.12), loc=(0, -0.2, 1.66), bev=0.03)
    for s in (-1, 1):
        for k in range(4):
            b.lys(b.add("box", "#ffedaa", scale=(0.03, 0.36, 0.26), loc=(s * 0.585, -1.2 + k * 0.62, 1.36), vary=0))
        for y in (-1.2, 0.9):
            b.add("cyl", "#5a4030", seg=4, r1=0.035, depth=1.0, loc=(s * 0.45, y, 1.6), rot=(0, s * 0.25, 0), vary=0)
        b.add("cyl", "#8d949e", seg=8, r1=0.2, depth=0.6, loc=(s * 1.0, 1.3, 1.4), rot=R90, center=True, vary=0.03)
        for a in (0.4, 0.4 + math.pi / 2):
            b.add("box", "#fff4d6", scale=(1.2, 0.04, 0.14), loc=(s * 1.0, 1.65, 1.4), rot=(0, a, 0), vary=0.02)
    return model("airship", b.obj("airship", ao=1.2, ground=False, power=0.8))


def gold_rail():
    """Balustrad i vit marmor med svarvade stolpar i guld och ett klot per sektion."""
    b = B(493)
    b.cbox("#efeadd", (0.48, 4.0, 0.24), loc=(0, -2.0, 0.12), bev=0.06); b.cbox("#fffdf5", (0.4, 4.0, 0.16), loc=(0, -2.0, 0.98), bev=0.05); b.add("box", "#f0b93a", scale=(0.42, 4.0, 0.04), loc=(0, -2.0, 0.87), vary=0.02)
    for k in range(6):
        y = -0.6 - k * 0.56
        for z, r1, r2, h in ((0.22, 0.1, 0.05, 0.16), (0.38, 0.05, 0.12, 0.17), (0.55, 0.12, 0.05, 0.17), (0.72, 0.05, 0.1, 0.16)):
            b.add("cyl", "#f0b93a", seg=7, r1=r1, r2=r2, depth=h, loc=(0, y, z), vary=0.05)
    b.cbox("#fffdf5", (0.46, 0.46, 1.1), loc=(0, -0.2, 0.55), bev=0.07); b.add("ico", "#ffd45a", scale=0.2, loc=(0, -0.2, 1.26), sub=2, vary=0.05)
    return model("rail_gold", b.obj("rail_gold", ao=0.45))


# ---------------------------------------------------------------- nytt i omritningen: stolpar längs vägen och småsaker på marken

def stolpar():
    # gatlykta (Staden, Havsbron): armen pekar in över vägen (+x här, vrids per sida)
    b = B(501)
    b.cbox("#5b6472", (0.42, 0.42, 0.5), loc=(0, 0, 0.25), bev=0.07); b.add("cyl", "#7c8696", seg=7, r1=0.1, r2=0.065, depth=5.0, loc=(0, 0, 0.4), vary=0.02)
    for k in range(3):
        b.add("box", "#7c8696", scale=(0.55, 0.09, 0.09), loc=(0.22 + k * 0.42, 0, 5.42 + math.sin(k * 0.8 + 0.6) * 0.17), rot=(0, -0.42 + k * 0.32, 0), vary=0.02)
    b.cbox("#4a5464", (0.72, 0.3, 0.15), loc=(1.5, 0, 5.58), bev=0.05); b.lys(b.add("box", "#fff2b8", scale=(0.56, 0.2, 0.04), loc=(1.5, 0, 5.49), vary=0))
    b.cbox("#2f86d8", (0.05, 0.7, 0.9), loc=(0, 0.42, 3.3), bev=0.02); b.add("box", "#ffffff", scale=(0.06, 0.4, 0.1), loc=(0, 0.42, 3.42), vary=0); b.add("box", "#ffffff", scale=(0.06, 0.1, 0.4), loc=(0, 0.42, 3.42), vary=0)
    model("post_lamp", b.obj("post_lamp", ao=0.5))
    # skallstolpe (Öknen)
    b = B(502)
    b.add("cyl", "#9a6c42", seg=6, r1=0.12, r2=0.09, depth=3.0, vary=0.07); b.add("cyl", "#9a6c42", seg=6, r1=0.07, depth=1.5, loc=(0, 0, 2.3), rot=(0, math.pi / 2, 0), center=True, vary=0.07)
    b.cbox("#fbf3dc", (0.36, 0.3, 0.36), loc=(0, -0.2, 2.75), bev=0.09, taper=1.25); b.cbox("#efe4c6", (0.22, 0.26, 0.4), loc=(0, -0.24, 2.45), bev=0.06)
    for x in (-1, 1):
        b.add("box", "#3a2a22", scale=(0.1, 0.04, 0.1), loc=(x * 0.11, -0.37, 2.78), vary=0); b.add("cyl", "#e8d8b0", seg=6, r1=0.09, r2=0.06, depth=0.45, loc=(x * 0.18, -0.2, 2.88), rot=(0, x * 1.4, 0), vary=0.03); b.add("cone", "#fff8e6", seg=6, r1=0.06, r2=0, depth=0.4, loc=(x * 0.6, -0.2, 2.95), rot=(0, x * 0.3, 0), vary=0.02)
        for k in range(2):
            b.add("box", ("#e8553a", "#3fb0c8")[k], scale=(0.09, 0.03, 0.5), loc=(x * (0.55 + k * 0.14), 0, 2.03 - k * 0.05), rot=(0, x * 0.12, 0), vary=0.04)
    b.add("ico", "#c99a62", scale=(0.4, 0.4, 0.2), loc=(0, 0, 0.05), sub=1, jitter=0.04, vary=0.07); model("post_skull", b.obj("post_skull", ao=0.5))
    # tikifackla (Djungeln)
    b = B(503)
    b.add("cyl", "#a87844", seg=7, r1=0.1, depth=2.6, vary=0.06)
    b.cbox("#8a5a34", (0.44, 0.4, 0.8), loc=(0, 0, 1.7), bev=0.09); b.cbox("#5a3a26", (0.36, 0.06, 0.13), loc=(0, -0.21, 1.52), bev=0.02)
    for x in (-0.1, 0.1):
        b.cbox("#ffe08a", (0.13, 0.05, 0.15), loc=(x, -0.21, 1.82), bev=0.03); b.add("box", "#2a1a14", scale=(0.05, 0.06, 0.07), loc=(x, -0.22, 1.82), vary=0)
    b.add("cyl", "#6a4630", seg=7, r1=0.12, r2=0.24, depth=0.34, loc=(0, 0, 2.55), vary=0.05)
    for (s, z, c) in ((0.21, 3.0, "#ff8a2e"), (0.14, 3.14, "#ffd04a"), (0.08, 3.4, "#fff3b0")):
        b.lys(b.add("ico", c, scale=(s, s, s * 1.6), loc=(0.02, 0, z), sub=1, vary=0.06))
    for k in range(5):
        blad(b, 0, 0, 1.28, k * TAU / 5, 0.6, 0.12, "#4aa544", fall=0.5, n=2)
    model("post_tiki", b.obj("post_tiki", ao=0.4))
    # lykta med snö (Snöfjället)
    b = B(504)
    b.add("cyl", "#4a3a34", seg=7, r1=0.1, depth=2.8, vary=0.04); b.cbox("#4a3a34", (0.8, 0.1, 0.1), loc=(0.3, 0, 2.7), bev=0.02)
    b.cbox("#33363f", (0.36, 0.36, 0.08), loc=(0.6, 0, 2.1), bev=0.02); b.lys(b.cbox("#ffd77a", (0.27, 0.27, 0.36), loc=(0.6, 0, 2.3), bev=0.03)); b.add("cone", "#33363f", seg=4, r1=0.3, r2=0.05, depth=0.2, loc=(0.6, 0, 2.48), rot=(0, 0, 0.785), vary=0.02)
    b.dome("#fbfdff", (0.27, 0.27, 0.13), loc=(0.6, 0, 2.6), sub=1, lo=0, vary=0.02); b.dome("#fbfdff", (0.4, 0.13, 0.11), loc=(0.2, 0, 2.75), sub=1, lo=0, vary=0.02); b.dome("#eef6ff", (0.5, 0.5, 0.24), sub=1, lo=-0.1, vary=0.02)
    b.cbox("#d8402f", (0.24, 0.05, 0.7), loc=(0, -0.12, 1.9), bev=0.01); b.cbox("#fbf6ea", (0.24, 0.055, 0.14), loc=(0, -0.12, 1.75), bev=0.01)
    model("post_snow", b.obj("post_snow", ao=0.4))
    # eldfat (Vulkanen)
    b = B(505)
    for k in range(3):
        b.add("cyl", "#5a4c50", seg=6, r1=0.34 - k * 0.07, r2=0.3 - k * 0.07, depth=0.62, loc=(0, 0, k * 0.6), rot=(0, 0, k * 0.4), vary=0.08)
    b.add("cyl", "#3c3338", seg=8, r1=0.26, r2=0.56, depth=0.4, loc=(0, 0, 1.75), vary=0.05); b.lys(b.add("cyl", "#ff9a2e", seg=8, r1=0.48, depth=0.05, loc=(0, 0, 2.12), vary=0.08))
    for (x, y, s, h, c) in ((0, 0, 0.26, 0.6, "#ff7a1e"), (0.18, 0.06, 0.17, 0.42, "#ffb03a"), (-0.18, -0.05, 0.17, 0.46, "#ffb03a"), (0, -0.05, 0.13, 0.5, "#ffe88a")):
        b.lys(b.add("cone", c, seg=5, r1=s, r2=0, depth=h, loc=(x, y, 2.12), vary=0.06))
    model("post_fire", b.obj("post_fire", ao=0.5))
    # kristallykta (Kristallgrottan)
    b = B(506)
    b.cbox("#5a4d76", (0.5, 0.5, 0.4), loc=(0, 0, 0.2), bev=0.1); b.add("cyl", "#6d5f8c", seg=6, r1=0.14, r2=0.1, depth=1.9, loc=(0, 0, 0.35), vary=0.06)
    for k in range(4):
        a = k * TAU / 4; b.add("cone", "#8f7cae", seg=4, r1=0.07, r2=0.02, depth=0.6, loc=(math.cos(a) * 0.16, math.sin(a) * 0.16, 2.15), rot=(-math.sin(a) * 0.35, math.cos(a) * 0.35, 0), vary=0.05)
    v = b.add("cone", "#9af4ff", seg=6, r1=0.24, r2=0, depth=0.6, loc=(0, 0, 2.75), vary=0.1) + b.add("cone", "#6ae0ff", seg=6, r1=0.24, r2=0, depth=0.4, loc=(0, 0, 2.75), rot=(math.pi, 0, 0), vary=0.1); b.lys(v)
    model("post_crystal", b.obj("post_crystal", ao=0.4))
    # pelare med vimpel (Molnriket)
    b = B(507)
    b.cbox("#efeadd", (0.62, 0.62, 0.3), loc=(0, 0, 0.15), bev=0.07); b.add("cyl", "#fffdf5", seg=10, r1=0.24, r2=0.2, depth=2.9, loc=(0, 0, 0.3), vary=0.02); b.cbox("#f0b93a", (0.56, 0.56, 0.2), loc=(0, 0, 3.25), bev=0.06)
    b.add("ico", "#ffd45a", scale=0.26, loc=(0, 0, 3.58), sub=2, vary=0.04)
    flik(b, [[(-0.02 + d, -0.28, z), (0.36 + d, -0.31, z), (0.74 + d, -0.28, z + dz)] for d, z, dz in ((-0.38, 3.0, 0), (-0.38, 2.2, 0), (-0.38, 1.5, 0))], "#3f8fe0"); b.cbox("#f0b93a", (0.86, 0.07, 0.07), loc=(0, -0.29, 3.02), bev=0.02); b.lys(b.add("ico", "#ffe27a", scale=(0.14, 0.03, 0.14), loc=(0, -0.32, 2.4), sub=1, vary=0.02))
    model("post_gold", b.obj("post_gold", ao=0.4))


def gras(b, x, y, n, h, cols, w=0.05):
    r = b.rnd
    for k in range(n):
        a = r.uniform(0, TAU); L = h * r.uniform(0.7, 1.15); t = r.uniform(0.1, 0.5) * L; c = r.choice(cols); nx, ny = -math.sin(a) * w, math.cos(a) * w
        px, py = x + math.cos(a) * 0.06, y + math.sin(a) * 0.06
        P = [(px - nx, py - ny, 0), (px + nx, py + ny, 0), (px + math.cos(a) * t, py + math.sin(a) * t, L)]
        b.poly(P, [(0, 1, 2)], c, vary=0.1); b.poly(P, [(2, 1, 0)], c, vary=0.1)


def smasaker():
    """Markens småsaker: ett par varianter per plats, billiga och många."""
    b = B(521); r = b.rnd     # öken: torrt gräs, stenar, liten kaktus
    gras(b, 0, 0, 9, 0.55, ["#c9a24e", "#dcbc68", "#a88a42"]); [b.add("ico", "#cf9c64", scale=s, loc=(x, y, s * 0.3), sub=1, jitter=0.03, vary=0.1, top="#eec68c") for x, y, s in ((0.6, 0.2, 0.2), (0.8, -0.1, 0.12), (-0.5, 0.4, 0.15))]
    model("mark_oken_a", b.obj("mark_oken_a", ao=0.25))
    b = B(522)
    for k in range(3):
        a = k * 2.1; b.add("ico", "#6aa850", scale=(0.22, 0.22, 0.27), loc=(math.cos(a) * 0.25, math.sin(a) * 0.25, 0.18), sub=2, vary=0.12, top="#a4d472"); b.add("cone", "#ff8fb4", seg=5, r1=0.02, r2=0.08, depth=0.1, loc=(math.cos(a) * 0.25, math.sin(a) * 0.25, 0.43), vary=0.03)
    for k in range(4):
        b.add("cyl", "#f7eed4", seg=5, r1=0.03, depth=0.42, loc=(0.75, -0.3 + k * 0.13, 0.03), rot=(0.2, 1.3 - 0.1 * k, 0), vary=0.03)
    model("mark_oken_b", b.obj("mark_oken_b", ao=0.25))
    b = B(523); gras(b, 0, 0, 12, 0.7, ["#5fb04a", "#7cc95a", "#429a42"], 0.06); gras(b, 0.5, 0.3, 7, 0.45, ["#5fb04a", "#8fd45e"])
    for k in range(3):
        b.add("cone", ("#ff6f91", "#ffd35a", "#ffffff")[k], seg=5, r1=0.02, r2=0.1, depth=0.09, loc=(0.2 + k * 0.17, -0.25 + k * 0.2, 0.42), vary=0.03); b.add("box", "#429a42", scale=(0.02, 0.02, 0.42), loc=(0.2 + k * 0.17, -0.25 + k * 0.2, 0.21), vary=0)
    model("mark_djungel_a", b.obj("mark_djungel_a", ao=0.3))
    b = B(524)
    for k in range(8):
        blad(b, 0, 0, 0.12, k * TAU / 8, b.rnd.uniform(0.75, 1.1), 0.15, "#3f9a48" if k % 2 else "#58b450", fall=0.35, n=3)
    b.add("cyl", "#f3e3c8", seg=6, r1=0.06, depth=0.25, loc=(0.9, 0.4, 0), vary=0.03); b.dome("#e8483a", (0.2, 0.2, 0.15), loc=(0.9, 0.4, 0.23), sub=1, lo=-0.1, vary=0.04)
    model("mark_djungel_b", b.obj("mark_djungel_b", ao=0.3))
    b = B(525)
    for (x, y, s) in ((0, 0, 0.6), (0.7, 0.25, 0.38), (-0.55, 0.3, 0.3)):
        b.dome("#dfebf8", (s * 1.4, s, s * 0.5), loc=(x, y, -0.02), sub=2, lo=0, vary=0.02, top="#ffffff")
    gras(b, 0.2, -0.45, 7, 0.4, ["#9a8a68", "#b8a67e"]); model("mark_vinter_a", b.obj("mark_vinter_a", ao=0.35))
    b = B(526); b.add("cyl", "#7a5638", seg=8, r1=0.32, r2=0.28, depth=0.45, vary=0.07); b.add("cyl", "#d9b07c", seg=8, r1=0.27, depth=0.03, loc=(0, 0, 0.45), vary=0.04); b.dome("#fbfdff", (0.27, 0.22, 0.12), loc=(0.04, 0.03, 0.46), sub=1, lo=0, vary=0.02); b.dome("#eef6ff", (0.62, 0.55, 0.16), sub=1, lo=-0.05, vary=0.02)
    for k in range(3):
        b.add("ico", "#a9d8f5", scale=(0.1, 0.1, 0.24), loc=(0.75 + k * 0.14, -0.2 + k * 0.1, 0.12), sub=1, jitter=0.02, vary=0.08)
    model("mark_vinter_b", b.obj("mark_vinter_b", ao=0.35))
    b = B(527); r = b.rnd     # vulkan: sprickor och aska
    for k in range(5):
        a = k * TAU / 5 + r.uniform(-0.2, 0.2); L = r.uniform(0.6, 1.2); c, s = math.cos(a), math.sin(a); w = 0.07
        b.lys(b.poly([(-s * w, c * w, 0.015), (s * w, -c * w, 0.015), (c * L * 0.5 + s * 0.12, s * L * 0.5 - c * 0.12, 0.015), (c * L, s * L, 0.015), (c * L * 0.5 - s * 0.02, s * L * 0.5 + c * 0.02, 0.015)], [(0, 1, 2, 3, 4)], "#ff8a2a", vary=0.1))
    for k in range(6):
        a = k * TAU / 6; b.add("ico", "#4c4148", scale=r.uniform(0.1, 0.2), loc=(math.cos(a) * 0.5, math.sin(a) * 0.5, 0.04), sub=1, jitter=0.03, vary=0.12, top="#75666c")
    model("mark_vulkan_a", b.obj("mark_vulkan_a", ao=0.2))
    b = B(528)
    for k in range(4):
        a = k * 1.7; x, y = math.cos(a) * 0.35, math.sin(a) * 0.35; h = 0.25 + k * 0.1
        b.add("cyl", "#eadcff", seg=5, r1=0.05, depth=h, loc=(x, y, 0), vary=0.03); b.lys(b.dome("#ff9af0" if k % 2 else "#7fe8ff", (0.18 + k * 0.02, 0.18 + k * 0.02, 0.15), loc=(x, y, h - 0.02), sub=1, lo=-0.1, vary=0.06))
    b.add("ico", "#4a3f62", scale=(0.6, 0.5, 0.1), sub=1, jitter=0.04, vary=0.08); model("mark_kristall_a", b.obj("mark_kristall_a", ao=0.25))
    b = B(529)
    for k in range(5):
        a = k * TAU / 5; kristallstav(b, ("#b67cff", "#5aefff", "#ff9af0")[k % 3], 0.09, 0.35 + (k % 3) * 0.16, (math.cos(a) * 0.16, math.sin(a) * 0.16, 0), (-math.sin(a) * 0.45, math.cos(a) * 0.45, 0), k % 2 == 0)
    model("mark_kristall_b", b.obj("mark_kristall_b", ao=0.25))


def world2():
    crystal("crystal_a", 483, ["#b07cff", "#8a5cff", "#d79aff"]); crystal("crystal_b", 484, ["#3ff0ff", "#7ab8ff", "#b07cff"])
    stalagmite(); crystal_rail()
    cloud("cloud", 494); sky_island(); airship(); gold_rail()
    world2_guns(); crystalboss(); titan()


def all_props():
    cactus("cactus_a", 441); cactus("cactus_b", 442)
    rock("rock_desert", 443, "#c98a58", top="#f0bf84")
    dune(); mesa()
    stone_rail("rail_stone", "#d9ac74", 444)
    pine_snow("pine_a", 451); pine_snow("pine_b", 452)
    rock("rock_snow", 453, "#7b8596", top="#ffffff", extra="#fbfdff")
    mountain("mountain", 454, "#66748c", "#fbfdff")
    snowbank()
    palm("palm", 461)
    bush("bush", 462, "#469a3e")
    jungle_tree("jtree_a", 463); jungle_tree("jtree_b", 464)
    rock("rock_moss", 465, "#7b7a74", top="#a3a094", extra="#6fb04a")
    wood_rail()
    lava_rock("lava_rock", 471)
    volcano()
    stone_rail("rail_basalt", "#4a4046", 472, glow="#ff7a1e")
    island(); lighthouse(); boat(); bridge_rail()
    stolpar(); smasaker()


# ---------------------------------------------------------------- kör

def main():
    ut = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []     # bara de här modellerna, om några anges
    bpy.ops.wm.read_factory_settings(use_empty=True)
    soldier("soldier_blue", "#2f7fe0", "#1f4f8f", 11, gun_on=False)
    soldier("soldier_red", "#d8402f", "#8a2a20", 12)
    barrel()
    gatepost()
    railing()
    tower("tower_a", 71, 9, 9, 38, "#6f84a0", "#8fc4ee")
    tower("tower_b", 72, 12, 8, 52, "#8a7f8e", "#9ad0e8")
    tower("tower_c", 73, 7, 7, 30, "#a08a7c", "#86b8e6")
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
        if ut and root.name not in ut:
            continue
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
    if ut:
        return
    for i, root in enumerate(MODELS):
        root.location.x += (i % 8) * 12.0
        root.location.y += (i // 8) * 30.0
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "sifferkriget_models.blend"))
    print(f"EXPORT klart: {len(MODELS)} modeller, {total} trianglar totalt")


main()
