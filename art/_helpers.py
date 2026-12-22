import bpy
import bmesh
import math
import os
import random
from mathutils import Matrix, Vector, Euler
from mathutils.bvhtree import BVHTree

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
        self.tagg = {}      # färg → alfa: js/gfx.js känner igen uniformens delar på alfavärdet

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
                l[self.col] = (lin(r), lin(g), lin(b), self.tagg.get(color.lower(), 1.0))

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

    # ---- omritningen: fasad låda med ljusa kanter, halvklot och lysande ytor
    def cbox(self, color, scale, loc=(0, 0, 0), rot=(0, 0, 0), bev=0.02, taper=1.0, vary=0.03, top=None, edge=0.2, glow=False):
        """Låda med avfasade kanter (44 trianglar). Kanterna målas ljusare, som slitna och belysta kanter."""
        bm = self.bm
        h = [x / 2 for x in scale]; bv = min(bev, min(h) * 0.6)
        m = Matrix.Translation(Vector(loc)) @ Euler(rot).to_matrix().to_4x4()
        P = {}
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    for ax in range(3):
                        c = [sx * (h[0] - (0 if ax == 0 else bv)), sy * (h[1] - (0 if ax == 1 else bv)), sz * (h[2] - (0 if ax == 2 else bv))]
                        if sz > 0:
                            c[0] *= taper; c[1] *= taper
                        P[(sx, sy, sz, ax)] = bm.verts.new(m @ Vector(c))
        big, kant = [], []
        S = (-1, 1)
        for ax in range(3):
            u, w = [i for i in range(3) if i != ax]
            for s in S:
                q = []
                for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    k = [0, 0, 0]; k[ax] = s; k[u] = a; k[w] = b; q.append(P[(*k, ax)])
                big.append(bm.faces.new(q))
            for a in S:            # kanterna längs axeln ax
                for b in S:
                    k0 = [0, 0, 0]; k0[u] = a; k0[w] = b
                    k1 = list(k0); k0[ax] = -1; k1[ax] = 1
                    kant.append(bm.faces.new([P[(*k0, u)], P[(*k1, u)], P[(*k1, w)], P[(*k0, w)]]))
        for sx in S:
            for sy in S:
                for sz in S:
                    kant.append(bm.faces.new([P[(sx, sy, sz, i)] for i in range(3)]))
        self._paint(big, color, vary, top)
        self._paint(kant, mix(color, "#fff3dc", edge), 0.02)
        vs = list(P.values())
        if glow:
            self.lys(vs)
        return vs

    def lys(self, verts):
        """Ytorna lyser: alfa 0 i färgen (skuggaren i js/gfx.js), och ingen inbakad skugga."""
        for f in {f for v in verts for f in v.link_faces}:
            for l in f.loops:
                c = l[self.col]; l[self.col] = (c[0], c[1], c[2], 0.0)

    def dome(self, color, scale, loc=(0, 0, 0), sub=2, lo=-0.05, hi=2.0, rot=(0, 0, 0), vary=0.03, top=None):
        """Klot där bara ytorna mellan höjderna lo och hi (−1..1) behålls: hjälmar, kupoler, halva huvuden."""
        bm = self.bm
        vs = bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)["verts"]
        fs = list({f for v in vs for f in v.link_faces})
        self._paint(fs, color, vary, top)
        bort = [f for f in fs if not lo <= f.calc_center_median().z <= hi]
        bmesh.ops.delete(bm, geom=bort, context="FACES")
        vs = [v for v in vs if v.is_valid and v.link_faces]
        if isinstance(scale, (int, float)):
            scale = (scale,) * 3
        m = Matrix.Translation(Vector(loc)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1.0))
        for v in vs:
            v.co = m @ v.co
        return vs

    def bake(self, dist, ground=True, power=1.0, rays=20):
        """Bakar in mjuk skugga (AO) i hörnens färg: skrymslen och undersidor blir mörkare och en aning kallare."""
        bm = self.bm
        bm.normal_update(); bm.faces.ensure_lookup_table()
        tree = BVHTree.FromBMesh(bm)
        rnd = random.Random(5)
        dirs = []
        for i in range(rays):
            z = 1 - (i + 0.5) / rays; a = i * 2.39996; r = math.sqrt(max(0, 1 - z * z)); dirs.append(Vector((r * math.cos(a), r * math.sin(a), z)))
        zmin = min((v.co.z for v in bm.verts), default=0)
        for f in bm.faces:
            n = f.normal
            if n.length < 0.5:
                continue
            q = Vector((0, 0, 1)).rotation_difference(n)
            ds = [q @ d for d in dirs]; c = f.calc_center_median()
            for l in f.loops:
                col = l[self.col]
                if col[3] < 0.5:
                    continue
                p = l.vert.co.lerp(c, 0.12) + n * dist * 0.02
                occ = 0.0
                for d in ds:
                    hit = tree.ray_cast(p, d, dist)
                    t = hit[3] if hit[0] is not None else None
                    if ground and d.z < -0.02:
                        tg = (zmin - 0.01 - p.z) / d.z
                        if tg < dist and (t is None or tg < t):
                            t = max(0, tg)
                    if t is not None:
                        occ += 1 - (t / dist) ** 0.8 * 0.85
                k = max(0.0, 1 - occ / len(ds) * 1.15) ** power
                l[self.col] = tuple(col[i] * (s0 + (1 - s0) * k) for i, s0 in enumerate((0.20, 0.17, 0.26))) + (col[3],)

    def poly(self, pts, faces, color, vary=0.05):
        vs = [self.bm.verts.new(p) for p in pts]
        fs, har = [], set()      # ytorna ritas dubbelsidigt i spelet: samma yta åt andra hållet hoppas över
        for f in faces:
            if frozenset(f) not in har:
                har.add(frozenset(f)); fs.append(self.bm.faces.new([vs[i] for i in f]))
        self._paint(fs, color, vary)
        return vs

    def obj(self, name, loc=(0, 0, 0), ao=0.35, ground=True, power=1.0):
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        if ao:
            self.bake(ao, ground, power)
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


