"""The RYVO plaza: the logo laid on the ground, its letters as walls and its star as a sundial.

    blender --background --factory-startup --python scripts/plaza/build_plaza.py -- --glb public/media/plaza/plaza.glb
    blender ... -- --blend plaza.blend --plates <folder>

One metre is two units of the logo. North is up on the logo. See scripts/plaza/README.md.
"""
import argparse
import math
import os
import re
import sys

import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
LOGO = os.path.join(ROOT, "components", "intro", "ryvo-logo-data.ts")
METRE_PER_UNIT = 0.5
ANGLE = math.radians(36)
WALL_HEIGHT = 9.0
WALL_BEVEL = 0.12
BLADE_WIDTH = 0.6
RAY_REACH = 68.28 * METRE_PER_UNIT
LETTERS = {"r-body": "R", "r-foot": "R_Foot", "y": "Y", "v": "V", "o": "O"}


def read_logo():
    source = open(LOGO, encoding="utf8").read()
    cx, cy = (float(v) for v in re.search(r"cx: ([\d.]+), cy: ([\d.]+)", source).groups())
    shapes = dict(re.findall(r'"([a-z-]+)": "(M[^"]+)"', source))
    return (cx, cy), shapes


def rings_of(path, centre):
    """The outlines of a shape, in metres, around the star. Its only arcs are the star's core."""
    rings, ring = [], []
    for command, body in re.findall(r"([MLAZ])([^MLAZ]*)", path):
        numbers = [float(n) for n in re.findall(r"-?[\d.]+", body)]
        if command == "Z":
            rings.append(ring)
            ring = []
            continue
        x, y = numbers[-2:]
        ring.append(((x - centre[0]) * METRE_PER_UNIT, (centre[1] - y) * METRE_PER_UNIT))
    return rings


def flat_curve(name, rings):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "2D"
    curve.fill_mode = "BOTH"
    for ring in rings:
        spline = curve.splines.new("POLY")
        spline.points.add(len(ring) - 1)
        for point, (x, y) in zip(spline.points, ring):
            point.co = (x, y, 0, 1)
        spline.use_cyclic_u = True
    return curve


def collection(name):
    made = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(made)
    return made


def as_mesh(name, curve, z, home, material):
    made = bpy.data.objects.new(name, curve)
    bpy.context.scene.collection.objects.link(made)
    made.location.z = z
    bpy.context.view_layer.update()
    evaluated = made.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh = bpy.data.meshes.new_from_object(evaluated)
    mesh.transform(made.matrix_world)
    bpy.data.objects.remove(made)
    solid = bpy.data.objects.new(name, mesh)
    mesh.name = name
    mesh.materials.clear()
    mesh.materials.append(material)
    home.objects.link(solid)
    return solid


def material(name, value, roughness=0.9):
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    shader = made.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = (value, value, value, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Specular IOR Level"].default_value = 0.15
    return made


def tidy(solid):
    """Flat faces keep as few triangles as they need."""
    bpy.context.view_layer.objects.active = solid
    solid.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=0.002)
    bpy.ops.mesh.dissolve_limited(angle_limit=math.radians(0.5))
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    solid.select_set(False)
    for face in solid.data.polygons:
        face.use_smooth = False


def build_blade(home, stone):
    """The sundial's blade: it leaves the centre of the star and rises over its north ray at 36 degrees."""
    top = RAY_REACH * math.tan(ANGLE)
    w = BLADE_WIDTH / 2
    points = [(x, y, z) for x in (-w, w) for y, z in ((0, 0), (RAY_REACH, 0), (RAY_REACH, top))]
    faces = [(0, 2, 1), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)]
    mesh = bpy.data.meshes.new("SM_Plaza_Blade")
    mesh.from_pydata(points, [], faces)
    mesh.materials.append(stone)
    blade = bpy.data.objects.new("SM_Plaza_Blade", mesh)
    home.objects.link(blade)
    tidy(blade)
    return blade


def build(home):
    centre, shapes = read_logo()
    stone = material("MAT_Plaza_Stone", 0.82)
    ink = material("MAT_Plaza_Ink", 0.012)
    solids = []
    for shape, letter in LETTERS.items():
        curve = flat_curve(letter, rings_of(shapes[shape], centre))
        curve.extrude = WALL_HEIGHT / 2 - WALL_BEVEL
        curve.bevel_depth = WALL_BEVEL
        curve.bevel_resolution = 0
        curve.offset = -WALL_BEVEL
        solids.append(as_mesh(f"SM_Plaza_{letter}", curve, WALL_HEIGHT / 2, home, stone))
        tidy(solids[-1])
    solids.append(build_blade(home, stone))
    rays = [ring for name, path in shapes.items() if name.startswith("ray") for ring in rings_of(path, centre)]
    star = as_mesh("SM_Plaza_Star", flat_curve("Star", rays), 0.02, home, ink)
    tidy(star)
    return [*solids, star]


def export_glb(path, solids):
    for made in bpy.context.scene.objects:
        made.select_set(made in solids)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=os.path.abspath(path), export_format="GLB", use_selection=True, export_yup=True,
        export_texcoords=False, export_materials="EXPORT", export_animations=False, export_apply=True,
    )
    print("GLB", os.path.getsize(path), "bytes")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--glb")
    parser.add_argument("--blend")
    parser.add_argument("--plates")
    parser.add_argument("--draft", action="store_true", help="plates four times smaller, to check the framing")
    options = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])

    bpy.ops.wm.read_factory_settings(use_empty=True)
    solids = build(collection("COL_Plaza"))
    print("TRIANGLES", sum(len(p.vertices) - 2 for s in solids for p in s.data.polygons))
    if options.glb:
        export_glb(options.glb, solids)
    if options.blend or options.plates:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import plaza_studio
        plaza_studio.light_and_cameras(collection)
        if options.blend:
            bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(options.blend))
        if options.plates:
            plaza_studio.render_plates(options.plates, *((25, 32) if options.draft else ()))


main()
