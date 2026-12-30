"""Sun, cameras and still pictures of the plaza. Used by build_plaza.py."""
import math
import os

import bpy
from mathutils import Matrix, Vector

LATITUDE = math.radians(36)
SUN_SIZE = math.radians(0.8)
SAMPLES = 96
FORMATS = {"tall": (1080, 1920), "wide": (1920, 1080)}

# name: hour, where the camera stands, what it looks at, focal length in mm for the tall picture and for the wide one.
# The first ones are taken from a person's height: they are the places where a campaign can be set.
CAMERAS = {
    "Cut": (15, (6, 14, 1.65), (15, 36, 3.6), 30, 26),
    "Blade": (16, (26, 8, 1.65), (0, 17, 7.5), 24, 24),
    "Passage": (10, (-3, 24, 1.65), (-1, 60, 4.2), 26, 22),
    "Star": (14, (-5, -27, 9), (1, 14, 3.5), 28, 26),
    "Plan": (14.5, (0.25, 9.37, 420), (0.25, 9.37, 0), 34, 60),
}


def sun_direction(hour):
    """Same light as lib/sun.ts: an equinox in Tunis. East, north, up."""
    angle = math.radians((hour - 12) * 15)
    return Vector((-math.sin(angle), -math.sin(LATITUDE) * math.cos(angle), math.cos(LATITUDE) * math.cos(angle)))


def weathered(stone):
    """Plaster instead of a perfect white: seen only in the still pictures, never in the page's model."""
    nodes, links = stone.node_tree.nodes, stone.node_tree.links
    shader = nodes["Principled BSDF"]
    position = nodes.new("ShaderNodeNewGeometry")
    cloud = nodes.new("ShaderNodeTexNoise")
    cloud.inputs["Scale"].default_value = 0.35
    cloud.inputs["Detail"].default_value = 8
    grain = nodes.new("ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value = 14
    grain.inputs["Detail"].default_value = 6
    shade = nodes.new("ShaderNodeMapRange")
    shade.inputs["To Min"].default_value = 0.7
    shade.inputs["To Max"].default_value = 0.86
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.16
    bump.inputs["Distance"].default_value = 0.02
    for noise in (cloud, grain):
        links.new(position.outputs["Position"], noise.inputs["Vector"])
    links.new(cloud.outputs["Fac"], shade.inputs["Value"])
    links.new(shade.outputs["Result"], shader.inputs["Base Color"])
    links.new(grain.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], shader.inputs["Normal"])


def white_sky():
    """The camera sees a white sky; the walls receive much less from it, so that the shade stays dark."""
    world = bpy.data.worlds.new("WRL_Plaza")
    world.use_nodes = True
    nodes, links = world.node_tree.nodes, world.node_tree.links
    path = nodes.new("ShaderNodeLightPath")
    strength = nodes.new("ShaderNodeMapRange")
    strength.inputs["To Min"].default_value = 0.045
    strength.inputs["To Max"].default_value = 0.86
    background = nodes["Background"]
    background.inputs["Color"].default_value = (1, 1, 1, 1)
    links.new(path.outputs["Is Camera Ray"], strength.inputs["Value"])
    links.new(strength.outputs["Result"], background.inputs["Strength"])
    bpy.context.scene.world = world


def light_and_cameras(collection):
    scene = bpy.context.scene
    stone = bpy.data.materials["MAT_Plaza_Stone"]
    weathered(stone)
    white_sky()

    ground = bpy.data.meshes.new("SM_Plaza_Ground")
    ground.from_pydata([(-900, -900, 0), (900, -900, 0), (900, 900, 0), (-900, 900, 0)], [], [(0, 1, 2, 3)])
    ground.materials.append(stone)
    collection("COL_Ground").objects.link(bpy.data.objects.new("SM_Plaza_Ground", ground))

    lamp = bpy.data.lights.new("LGT_Sun", "SUN")
    lamp.energy = 3.3
    lamp.angle = SUN_SIZE
    collection("COL_Light").objects.link(bpy.data.objects.new("LGT_Sun", lamp))

    cameras = collection("COL_Cameras")
    for name, (_, place, target, lens, _) in CAMERAS.items():
        made = bpy.data.objects.new(f"CAM_{name}", bpy.data.cameras.new(f"CAM_{name}"))
        made.data.lens = lens
        made.data.clip_end = 2000
        away = Vector(place) - Vector(target)
        # From straight above there is no way up to keep: north goes to the top of the picture.
        turn = Matrix.Identity(3).to_quaternion() if away.xy.length < 0.01 else away.to_track_quat("Z", "Y")
        made.location, made.rotation_mode, made.rotation_quaternion = place, "QUATERNION", turn
        cameras.objects.link(made)
    scene.camera = bpy.data.objects["CAM_Cut"]
    set_hour(CAMERAS["Cut"][0])
    scene.view_settings.view_transform = "Standard"
    scene.render.engine = "CYCLES"
    # The shade has to stay black: light goes from one wall to another once, not four times.
    scene.cycles.diffuse_bounces = 1
    scene.view_settings.look = "Medium High Contrast"


def set_hour(hour):
    sun = bpy.data.objects["LGT_Sun"]
    sun.rotation_mode = "QUATERNION"
    sun.rotation_quaternion = sun_direction(hour).to_track_quat("Z", "Y")


def use_graphics_card():
    preferences = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA"):
        try:
            preferences.compute_device_type = kind
        except TypeError:
            continue
        preferences.get_devices()
        if any(device.type == kind for device in preferences.devices):
            for device in preferences.devices:
                device.use = device.type == kind
            bpy.context.scene.cycles.device = "GPU"
            return


def render(path, camera, size, lens):
    scene = bpy.context.scene
    scene.camera = bpy.data.objects[f"CAM_{camera}"]
    scene.camera.data.lens = lens
    set_hour(CAMERAS[camera][0])
    scene.render.resolution_x, scene.render.resolution_y = size
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("PLATE", path)


def render_plates(folder, share=100, samples=SAMPLES):
    scene = bpy.context.scene
    use_graphics_card()
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.render.resolution_percentage = share
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "BW"
    folder = os.path.abspath(folder)
    for name, (_, _, _, tall, wide) in CAMERAS.items():
        for shape, lens in (("tall", tall), ("wide", wide)):
            render(os.path.join(folder, f"plaza-{name.lower()}-{shape}.png"), name, FORMATS[shape], lens)
