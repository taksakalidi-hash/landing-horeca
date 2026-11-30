import bpy, math, random
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE' if False else 'CYCLES'
sc.cycles.samples = 48; sc.cycles.use_denoising = False
sc.render.resolution_x, sc.render.resolution_y = 1280, 720
sc.render.image_settings.file_format = 'PNG'
# world: warm studio light
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (0.95, 0.80, 0.42, 1); bg.inputs[1].default_value = 0.8
# floor
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
floor = bpy.context.active_object
m = bpy.data.materials.new("Floor"); m.use_nodes = True
m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.85, 0.62, 0.30, 1)
m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.6
floor.data.materials.append(m)
# gold coins: a stack and one tilted
gold = bpy.data.materials.new("Gold"); gold.use_nodes = True
p = gold.node_tree.nodes["Principled BSDF"]
p.inputs["Base Color"].default_value = (1.0, 0.72, 0.18, 1); p.inputs["Metallic"].default_value = 1.0; p.inputs["Roughness"].default_value = 0.22
for i in range(7):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.42, depth=0.07, location=(-0.6 + 0.02 * i, 0.0, 0.035 + i * 0.075))
    c = bpy.context.active_object; c.data.materials.append(gold)
    bpy.ops.object.shade_smooth(); c.rotation_euler = (0, 0, random.uniform(-0.1, 0.1))
    bpy.ops.object.modifier_add(type='BEVEL'); c.modifiers["Bevel"].width = 0.012; c.modifiers["Bevel"].segments = 3
bpy.ops.mesh.primitive_cylinder_add(radius=0.42, depth=0.07, location=(0.7, -0.3, 0.035))
t = bpy.context.active_object; t.data.materials.append(gold); t.rotation_euler = (math.radians(70), 0, math.radians(20))
bpy.ops.object.modifier_add(type='BEVEL'); t.modifiers["Bevel"].width = 0.012; t.modifiers["Bevel"].segments = 3
# camera + lights
bpy.ops.object.camera_add(location=(0.9, -2.6, 1.1), rotation=(math.radians(72), 0, math.radians(18)))
sc.camera = bpy.context.active_object
bpy.ops.object.light_add(type='AREA', location=(2.2, -2.0, 3.0)); L = bpy.context.active_object; L.data.energy = 900; L.data.size = 3
bpy.ops.object.light_add(type='AREA', location=(-2.5, 1.5, 1.8)); L2 = bpy.context.active_object; L2.data.energy = 250; L2.data.size = 3; L2.data.color = (1.0, 0.85, 0.6)
sc.render.filepath = "/workspace/landing-horeca/finance-toon/blender-test/coins.png"
bpy.ops.render.render(write_still=True)
print("RENDERED")
