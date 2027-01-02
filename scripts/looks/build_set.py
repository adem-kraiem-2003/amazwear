"""The studio where the campaign's looks stand, and the edge of the wall that passes from one look to the next.

blender --background --factory-startup --python scripts/looks/build_set.py -- --man man.png --out renders [--draft]
"""
import argparse
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

SLANT = math.tan(math.radians(36))
MAN_HEIGHT = 1.85
CAMERA = {"distance": 5.0, "height": 1.04}
WALL_BEHIND = 3.6

# Where the man stands in the last picture of the campaign's clip, in pixels, and a point the painted line goes through.
FORMATS = {
    "mobile": {"size": (1080, 1920), "head": 148, "feet": 1870, "middle": 590, "line": (590, 700)},
    "desktop": {"size": (1920, 1080), "head": 192, "feet": 1025, "middle": 952, "line": (960, 540)},
}
PAINTS = {"black-white": True, "white-black": False}
BLADE_SIZE = (240, 1500)


def material(name):
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    return made, made.node_tree.nodes, made.node_tree.links


def painted_room(size, line, is_black_first):
    """Paint seen from one point: the line is straight on the picture, over the wall and the floor alike."""
    made, nodes, links = material("MAT_Paint")
    shader = nodes["Principled BSDF"]
    window = nodes.new("ShaderNodeTexCoord").outputs["Window"]
    parts = nodes.new("ShaderNodeSeparateXYZ")
    links.new(window, parts.inputs[0])

    def maths(operation, a, b):
        node = nodes.new("ShaderNodeMath")
        node.operation = operation
        for slot, value in zip(node.inputs, (a, b)):
            if isinstance(value, (int, float)):
                slot.default_value = value
            else:
                links.new(value, slot)
        return node.outputs[0]

    width, height = size
    x = maths("MULTIPLY", parts.outputs["X"], width)
    y = maths("MULTIPLY", maths("SUBTRACT", 1, parts.outputs["Y"]), height)
    edge = maths("ADD", line[0], maths("MULTIPLY", maths("SUBTRACT", line[1], y), SLANT))
    is_left = maths("LESS_THAN", x, edge)

    grain = nodes.new("ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value = 2.2
    grain.inputs["Detail"].default_value = 9
    links.new(nodes.new("ShaderNodeTexCoord").outputs["Object"], grain.inputs["Vector"])

    def paint(dark, light):
        mix = nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        links.new(grain.outputs["Fac"], mix.inputs["Factor"])
        mix.inputs[6].default_value, mix.inputs[7].default_value = (dark,) * 3 + (1,), (light,) * 3 + (1,)
        return mix.outputs[2]

    black, white = paint(0.0045, 0.0085), paint(0.74, 0.79)
    choice = nodes.new("ShaderNodeMix")
    choice.data_type = "RGBA"
    links.new(is_left, choice.inputs["Factor"])
    links.new(white if is_black_first else black, choice.inputs[6])
    links.new(black if is_black_first else white, choice.inputs[7])
    links.new(choice.outputs[2], shader.inputs["Base Color"])
    shader.inputs["Roughness"].default_value = 0.62
    shader.inputs["Specular IOR Level"].default_value = 0.16

    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.06
    fine = nodes.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value = 90
    links.new(fine.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], shader.inputs["Normal"])
    return made


def mesh(name, vertices, faces, surface):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    made = bpy.data.objects.new(name, data)
    data.materials.append(surface)
    bpy.context.collection.objects.link(made)
    return made


def build_room(surface):
    """Floor and wall in one sheet, joined by a small curve so that no black gap shows between them."""
    radius, half, steps = 0.18, 16, 12
    profile = [(-14.0, 0.0), (WALL_BEHIND - radius, 0.0)]
    profile += [(WALL_BEHIND - radius + radius * math.sin(a), radius - radius * math.cos(a)) for a in np.linspace(0, math.pi / 2, steps)[1:]]
    profile += [(WALL_BEHIND, 9.0)]
    vertices = [(side, y, z) for y, z in profile for side in (-half, half)]
    faces = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(profile) - 1)]
    room = mesh("SM_Room", vertices, faces, surface)
    for face in room.data.polygons:
        face.use_smooth = True


def build_shadow_figure(man_file, at):
    """A body with the outline of the man, never seen: it only casts his shadow."""
    image = bpy.data.images.load(str(Path(man_file).resolve()))
    width, height = image.size
    alpha = np.array(image.pixels[:], np.float32).reshape(height, width, 4)[::-1, :, 3] > 0.5
    rows = np.flatnonzero(alpha.any(1))
    top, bottom = rows[0], rows[-1]
    scale = MAN_HEIGHT / (bottom - top)
    middle = (np.flatnonzero(alpha.any(0))[0] + np.flatnonzero(alpha.any(0))[-1]) / 2
    sides, step = 14, 12
    vertices, faces = [], []
    for y in range(top, bottom, step):
        edges = np.flatnonzero(np.diff(np.concatenate([[0], alpha[min(y + step // 2, bottom)].astype(int), [0]])))
        for start, end in edges.reshape(-1, 2):
            if end - start < 6:
                continue
            wide = (end - start) * scale / 2
            # Shoes are longer than they are wide; the rest of a body is flatter.
            z = (bottom - y) * scale
            deep = 0.13 if z < 0.09 else min(wide * 0.8, 0.13)
            x, first = ((start + end) / 2 - middle) * scale + at, len(vertices)
            for level in (z, max(z - step * scale, 0.0)):
                vertices += [(x + wide * math.cos(a), deep * math.sin(a), level) for a in np.linspace(0, 2 * math.pi, sides, endpoint=False)]
            faces += [(first + i, first + (i + 1) % sides, first + sides + (i + 1) % sides, first + sides + i) for i in range(sides)]
            faces += [tuple(range(first, first + sides)), tuple(range(first + 2 * sides - 1, first + sides - 1, -1))]
    figure = mesh("SM_ShadowFigure", vertices, faces, material("MAT_Figure")[0])
    figure.visible_camera = False
    figure.visible_diffuse = False
    figure.visible_glossy = False


def add_light(name, place, target, size, watts):
    data = bpy.data.lights.new(name, "AREA")
    data.shape, data.size, data.energy = "SQUARE", size, watts
    made = bpy.data.objects.new(name, data)
    made.location = place
    made.rotation_euler = (Vector(target) - Vector(place)).to_track_quat("-Z", "Y").to_euler()
    made.visible_camera = False
    bpy.context.collection.objects.link(made)


def start_scene(size, samples, share):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    preferences = bpy.context.preferences.addons["cycles"].preferences
    preferences.compute_device_type = "OPTIX"
    preferences.get_devices()
    for device in preferences.devices:
        device.use = device.type == "OPTIX"
    scene.cycles.device = "GPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.view_settings.view_transform = "Standard"
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.resolution_percentage = share
    scene.render.image_settings.file_format = "PNG"
    scene.world = bpy.data.worlds.new("WLD_Studio")
    scene.world.use_nodes = True
    return scene


def ambient(scene, strength):
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (1, 1, 1, 1)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value = strength


def render(scene, file):
    scene.render.filepath = str(file)
    bpy.ops.render.render(write_still=True)


def render_set(format_name, paint_name, options):
    chosen = FORMATS[format_name]
    width, height = chosen["size"]
    scene = start_scene(chosen["size"], options.samples, options.share)
    pixels_per_metre = (chosen["feet"] - chosen["head"]) / MAN_HEIGHT

    build_room(painted_room(chosen["size"], chosen["line"], PAINTS[paint_name]))
    build_shadow_figure(options.man, (chosen["middle"] - width / 2) / pixels_per_metre)

    lens = bpy.data.cameras.new("CAM_Look")
    lens.sensor_fit, lens.sensor_width = "HORIZONTAL", 36
    lens.lens = pixels_per_metre * CAMERA["distance"] * 36 / width
    horizon = chosen["feet"] - CAMERA["height"] * pixels_per_metre
    lens.shift_y = (horizon - height / 2) / width
    camera = bpy.data.objects.new("CAM_Look", lens)
    camera.location = (0, -CAMERA["distance"], CAMERA["height"])
    camera.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.collection.objects.link(camera)
    scene.camera = camera

    ambient(scene, 0.42)
    add_light("LGT_Key", (-3.4, -3.6, 4.2), (0, 0.6, 0.7), 2.4, 265)
    add_light("LGT_Wall", (1.5, -1.5, 6.5), (0.5, WALL_BEHIND, 1.8), 4.0, 190)
    render(scene, options.out / f"set-{format_name}-{paint_name}.png")


def render_blade(options):
    """The end of the wall, upright: the page leans it. What is around it is transparent, except the shadow it casts."""
    width, height = BLADE_SIZE
    scene = start_scene(BLADE_SIZE, options.samples * 2, 100)
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = "RGBA"

    plaster, nodes, links = material("MAT_WallEnd")
    shader = nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = (0.5, 0.5, 0.5, 1)
    shader.inputs["Roughness"].default_value = 0.8
    noise, bump = nodes.new("ShaderNodeTexNoise"), nodes.new("ShaderNodeBump")
    noise.inputs["Scale"].default_value, noise.inputs["Detail"].default_value = 38, 8
    bump.inputs["Strength"].default_value = 0.22
    links.new(noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], shader.inputs["Normal"])

    # One unit is the height of the page. The wall ends on x = 0 and shows its thickness on the left of that line.
    thick, deep, tall, arris = 0.018, 0.022, 0.8, 0.0022
    corners = [(0.0, 0.0), (-arris, 0.0008), (-thick, deep), (-thick, deep + 0.03), (0.3, deep + 0.03), (0.3, 0.0)]
    vertices = [(x, y, z) for z in (-tall, tall) for x, y in corners]
    count = len(corners)
    faces = [(i, (i + 1) % count, count + (i + 1) % count, count + i) for i in range(count)]
    mesh("SM_WallEnd", vertices, faces, plaster)
    behind = mesh("SM_Behind", [(-2, 0.075, -2), (2, 0.075, -2), (2, 0.075, 2), (-2, 0.075, 2)], [(0, 1, 2, 3)], material("MAT_Behind")[0])
    behind.is_shadow_catcher = True

    lens = bpy.data.cameras.new("CAM_Blade")
    lens.type, lens.ortho_scale = "ORTHO", 1.0
    camera = bpy.data.objects.new("CAM_Blade", lens)
    # The picture stops on the line of the cut: from there on the page shows the next look.
    camera.location = (-0.5 * width / height, -3, 0)
    camera.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.collection.objects.link(camera)
    scene.camera = camera

    ambient(scene, 0.5)
    add_light("LGT_Side", (1.1, -1.6, 0.7), (0, 0.05, 0), 1.1, 16)
    add_light("LGT_Front", (-0.7, -1.3, 1.3), (0, 0, 0.1), 0.5, 7)
    render(scene, options.out / "wall-end.png")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--man", required=True, help="PNG of the man cut out, as tall as the mobile picture")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--draft", action="store_true")
    parser.add_argument("--only", choices=["set", "blade"])
    options = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    options.out = options.out.resolve()
    options.out.mkdir(parents=True, exist_ok=True)
    options.samples, options.share = (48, 40) if options.draft else (160, 100)
    if options.only != "blade":
        for format_name in FORMATS:
            for paint_name in PAINTS:
                render_set(format_name, paint_name, options)
    if options.only != "set":
        render_blade(options)


main()
