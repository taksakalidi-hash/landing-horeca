import bpy,math,numpy as np
from mathutils import Vector
def reset(w,h,spp,world=(1,1,1),ws=.6):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spp; s.cycles.use_denoising=True
    s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.render.film_transparent=True; s.render.resolution_x=w; s.render.resolution_y=h; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Standard'; s.cycles.max_bounces=8; s.render.use_persistent_data=True
    wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True; b=wd.node_tree.nodes['Background']; b.inputs[0].default_value=(*world,1); b.inputs[1].default_value=ws; return s
def mat(name,col,rough=.4,metal=0,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*col,1); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    for a,v in k.items(): p.inputs[a.replace('_',' ')].default_value=v
    return m
def grid(name,P,m,closeu=False,sub=0,thick=0):
    n,k,_=P.shape; f=[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1) for i in range(n if closeu else n-1) for j in range(k-1)]
    me=bpy.data.meshes.new(name); me.from_pydata(P.reshape(-1,3).tolist(),[],f); me.polygons.foreach_set('use_smooth',[True]*len(f)); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); me.materials.append(m)
    if thick: q=o.modifiers.new('t','SOLIDIFY'); q.thickness=thick
    if sub: q=o.modifiers.new('s','SUBSURF'); q.render_levels=sub; q.levels=sub
    return o
def lathe(name,prof,m,n=96,**k):
    a=np.linspace(0,2*np.pi,n,endpoint=False)[:,None]; r=np.array([p[0] for p in prof])[None]; z=np.array([p[1] for p in prof])[None]
    return grid(name,np.stack([r*np.cos(a),r*np.sin(a),np.broadcast_to(z,(n,z.shape[1]))],-1),m,closeu=True,**k)
def area(loc,size,power,col=(1,1,1),to=(0,0,0)):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=power; l.color=col; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); return o
def cam(loc,to=(0,0,0),ortho=None,lens=50):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho; o.rotation_euler=(0,0,0)
    else: c.lens=lens
    bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; return o
def catcher(z=0,s=30):
    bpy.ops.mesh.primitive_plane_add(size=s,location=(0,0,z)); o=bpy.context.object; o.is_shadow_catcher=True; return o
def shot(p): bpy.context.scene.render.filepath=p; bpy.ops.render.render(write_still=True)
