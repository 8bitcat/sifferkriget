import bpy
import bmesh
import math
import os
import random
from mathutils import Matrix, Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "models")
os.makedirs(OUT, exist_ok=True)

MARK = "#ff00ff"


def lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def rgb(hexs):
    hexs = hexs.lstrip("#")
    return tuple(int(hexs[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def mix(a, b, t):
    a, b = rgb(a), rgb(b)
    return "#%02x%02x%02x" % tuple(int(round((a[i] + (b[i] - a[i]) * t) * 255)) for i in range(3))


class B:
    """Bygger ett nät av enkla former med färg per yta."""

    def __init__(self, seed=1):
        self.bm = bmesh.new()
        self.col = self.bm.loops.layers.float_color.new("Col")
        self.rnd = random.Random(seed)

    def _paint(self, faces, color, vary, top=None):
        zs = [f.calc_center_median().z for f in faces]
        z0, z1 = (min(zs), max(zs)) if zs else (0, 1)
        for f in faces:
            c = color
            if top is not None and z1 > z0:
                c = mix(color, top, (f.calc_center_median().z - z0) / (z1 - z0))
            r, g, b = rgb(c)
            if c.lower() != MARK:
                k = 1.0 + self.rnd.uniform(-vary, vary)
                r, g, b = min(1, r * k), min(1, g * k), min(1, b * k)
            for l in f.loops:
                l[self.col] = (lin(r), lin(g), lin(b), 1.0)

    def add(self, kind, color, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), jitter=0.0, vary=0.07,
            seg=6, r1=1.0, r2=0.0, depth=1.0, sub=1, taper=1.0, top=None, center=False):
        bm = self.bm
        if kind in ("cone", "cyl"):
            if kind == "cyl" and r2 == 0.0:
                r2 = r1
            res = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg,
                                        radius1=r1, radius2=r2, depth=depth)
            verts = res["verts"]
            if not center:
                for v in verts:
                    v.co.z += depth / 2
        elif kind == "ico":
            verts = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)["verts"]
        elif kind == "box":
            verts = bmesh.ops.create_cube(bm, size=1.0)["verts"]
            for v in verts:
                if v.co.z > 0:
                    v.co.x *= taper
                    v.co.y *= taper
        else:
            raise ValueError(kind)
        faces = list({f for v in verts for f in v.link_faces})
        self._paint(faces, color, vary, top)
        if isinstance(scale, (int, float)):
            scale = (scale, scale, scale)
        m = Matrix.Translation(Vector(loc)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1.0))
        for v in verts:
            v.co = m @ v.co
            if jitter:
                v.co += Vector((self.rnd.uniform(-1, 1), self.rnd.uniform(-1, 1), self.rnd.uniform(-1, 1))) * jitter
        return verts

    def poly(self, pts, faces, color, vary=0.05):
        vs = [self.bm.verts.new(p) for p in pts]
        fs = [self.bm.faces.new([vs[i] for i in f]) for f in faces]
        self._paint(fs, color, vary)
        return vs

    def obj(self, name, loc=(0, 0, 0)):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        me = bpy.data.meshes.new(name)
        self.bm.to_mesh(me)
        self.bm.free()
        attr = me.color_attributes.get("Col")
        if attr:
            me.color_attributes.active_color = attr
            me.color_attributes.render_color_index = list(me.color_attributes).index(attr)
        ob = bpy.data.objects.new(name, me)
        ob.location = loc
        bpy.context.scene.collection.objects.link(ob)
        return ob


MODELS = []


def model(name, parts):
    """parts: ett objekt eller en lista. Flera delar får en gemensam rot (tom)."""
    if not isinstance(parts, (list, tuple)):
        parts = [parts]
    if len(parts) == 1:
        root = parts[0]
        root.name = name
    else:
        root = bpy.data.objects.new(name, None)
        bpy.context.scene.collection.objects.link(root)
        for p in parts:
            if p.parent is None:
                p.parent = root
    MODELS.append(root)
    return root


def empty(name, loc, parent):
    e = bpy.data.objects.new(name, None)
    e.location = loc
    e.parent = parent
    bpy.context.scene.collection.objects.link(e)
    return e


TAU = math.tau


def log_on(b, p0, p1, rad=0.09, col="#6a4428"):
    """En stock mellan två punkter, med ljusa ändar."""
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    q = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_euler()
    b.add("cyl", col, seg=6, r1=rad, depth=d.length, loc=p0, rot=q, vary=0.08)
    b.add("cyl", "#cfa970", seg=6, r1=rad * 0.82, depth=0.012, loc=p1, rot=q, vary=0.03)
    b.add("cyl", "#cfa970", seg=6, r1=rad * 0.82, depth=0.012, loc=p0 - d.normalized() * 0.012, rot=q, vary=0.03)


