"""SIFFERKRIGET — bygger alla low poly-modeller i Blender och exporterar en GLB per modell.

    python tools/run_blender.py art/build_models.py

Färg per yta (attributet "Col"), inga texturer. Figurer tittar mot -Y i Blender (= +Z i spelet).
Hjälpfunktionerna (B, model, log_on …) ligger i art/_helpers.py.
"""
import os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "_helpers.py"), encoding="utf-8").read())


# ---------------------------------------------------------------- soldater (ett nät var, ritas som instanser)

def soldier(name, main, dark, seed):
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
    b.add("box", gun, scale=(0.07, 0.48, 0.08), loc=(0.03, -0.32, 0.44), vary=0.03)
    b.add("box", gun, scale=(0.05, 0.08, 0.14), loc=(0.03, -0.2, 0.36), vary=0.03)
    b.add("cyl", "#3d4148", seg=6, r1=0.022, depth=0.2, loc=(0.03, -0.56, 0.46), rot=(math.pi / 2, 0, 0), vary=0.02)
    return model(name, b.obj(name))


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


# ---------------------------------------------------------------- kör

def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    soldier("soldier_blue", "#2f7fe0", "#1f4f8f", 11)
    soldier("soldier_red", "#d8402f", "#8a2a20", 12)
    barrel()
    gatepost()
    railing()
    tower("tower_a", 71, 9, 9, 38, "#5a6b80")
    tower("tower_b", 72, 12, 8, 52, "#4d5d72")
    tower("tower_c", 73, 7, 7, 30, "#6b7a8c")
    finish()
    boss()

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
        root.location.x += (i % 6) * 6.0
        root.location.y += (i // 6) * 14.0
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "sifferkriget_models.blend"))
    print(f"EXPORT klart: {len(MODELS)} modeller, {total} trianglar totalt")


main()
