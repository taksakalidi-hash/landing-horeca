# Фильм «Вишня»: один непрерывный кадр. film.py <lib> <out> <кадры|all> <w> <h> <spp>
import sys,math; A=sys.argv; LIB,OUT,WH,RW,RH,SPP=A[1],A[2],A[3],int(A[4]),int(A[5]),int(A[6])
sys.argv=['x',LIB,OUT,'none','100',str(SPP)]
src=open(LIB+'/cake.py').read().split("lathe('stand'")[0]; src=src.replace("inputs['Strength'].default_value=.75","inputs['Strength'].default_value=.4"); exec(src)
N=132
s.render.film_transparent=False; s.render.resolution_x,s.render.resolution_y=RW,RH; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.35
s.cycles.max_bounces=5; s.cycles.transparent_max_bounces=4; s.cycles.adaptive_threshold=.08; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False; s.cycles.sample_clamp_indirect=4
s.render.use_motion_blur=True; s.render.motion_blur_shutter=.45; s.frame_start=0; s.frame_end=N-1
for o in list(bpy.data.objects):
    if o.type=='LIGHT': bpy.data.objects.remove(o)
# главная вишня вместо центральной
for o in(main[25],main[26]): o.parent=None; o.hide_render=True
hero=bpy.data.objects.new('hero',None); bpy.context.collection.objects.link(hero)
b=ball(0,0,0,.165,FR); b.modifiers[0].render_levels=2; b.rotation_euler=(0,0,0); b.parent=hero; st=stem(0,0,.12,.52,-.16,.07); st.parent=hero
# стол, подставка, фон
lathe('stand',[(.001,-.86),(.62,-.86),(.66,-.83),(.60,-.78),(.26,-.70),(.13,-.55),(.12,-.36),(.20,-.20),(.40,-.12),(1.56,-.09),(1.66,-.05),(1.67,.015),(1.63,.01),(1.55,-.02),(.001,-.02)],mat('gold',(.80,.42,.16),.22,1),128,sub=1)
bpy.ops.mesh.primitive_plane_add(size=160,location=(0,0,-.86)); bpy.context.object.data.materials.append(mat('table',(.085,.003,.010),.34,0,Specular_IOR_Level=.12))
nt=s.world.node_tree; tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1
nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],mr.inputs[0]); nt.links.new(mr.outputs[0],rp.inputs[0]); nt.links.new(rp.outputs[0],nt.nodes['Background'].inputs[0]); nt.nodes['Background'].inputs[1].default_value=1
el=rp.color_ramp.elements; el[0].position=.42; el[0].color=(.05,.002,.007,1); el[1].position=1; el[1].color=(.035,.006,.012,1); e_=el.new(.52); e_.color=(.21,.016,.022,1); e_=el.new(.66); e_.color=(.065,.004,.010,1)
def emis(n,c,k):
    m=bpy.data.materials.new(n); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(0,0,0,1); p.inputs['Emission Color'].default_value=(*c,1); p.inputs['Emission Strength'].default_value=k; m.cycles.emission_sampling='NONE'; return m
E3=[emis('e1',(1,.50,.16),9),emis('e2',(1,.22,.20),7),emis('e3',(1,.74,.42),10)]
q=np.random.default_rng(11)
for i in range(150):
    a=q.uniform(0,6.283); r=q.uniform(8,17); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=q.uniform(.025,.075),location=(r*math.cos(a),r*math.sin(a),q.uniform(-.4,20))); bpy.context.object.data.materials.append(E3[i%3])
# сахарная пыль
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1); _i=bpy.context.object; IV=[np.array(v.co) for v in _i.data.vertices]; IF=[tuple(f.vertices) for f in _i.data.polygons]; bpy.data.objects.remove(_i)
V,F=[],[]
for i in range(900):
    a=q.uniform(0,6.283); r=q.uniform(.25,3.4)**1.0; p=np.array([r*math.cos(a),r*math.sin(a),q.uniform(.5,15.5)]); d=q.uniform(.004,.013); k=len(V)
    V+=[tuple(p+v*d*1.25) for v in IV]; F+=[tuple(k+j for j in f) for f in IF]
me=bpy.data.meshes.new('dust'); me.from_pydata(V,[],F); dust=bpy.data.objects.new('dust',me); bpy.context.collection.objects.link(dust); me.materials.append(mat('sug',(.95,.90,.86),.4))
# летящие продукты
SH=mat('egg',(.86,.62,.43),.35,0,Subsurface_Weight=.1); BU=mat('but',(.95,.72,.25),.35,0,Subsurface_Weight=.15); NU=mat('nut',(.36,.15,.05),.4)
fly=[]
def cube(sz,m,bv): bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=sz; bpy.ops.object.transform_apply(scale=True); w=o.modifiers.new('b','BEVEL'); w.width=bv; w.segments=3; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth',[True]*6); return o
for i in range(34):
    k=i%7
    if k in(0,4): o=cube((.42,.42,.10) if k==0 else (.55,.30,.09),CH,.03)
    elif k==1: o=lathe('egg',[(.21*math.sin(t)*(1-.16*math.cos(t)),.29*-math.cos(t)) for t in np.linspace(.001,3.1406,28)],SH,48,sub=1)
    elif k==2: o=ball(0,0,0,.16,FR)
    elif k==3: o=cube((.30,.30,.24),BU,.03)
    elif k==5: o=leaf(0,0,0,0,.42)
    else: o=lathe('nut',[(.12*math.sin(t)*(1+.12*math.cos(t)),.125*-math.cos(t)-(.03 if t>3 else 0)) for t in np.linspace(.001,3.1406,20)],NU,32,sub=1)
    z0=13.0-i*.29; a=i*2.4; r=q.uniform(.75,2.1); fly.append((o,a,r,z0,q.uniform(-1,1,3)*9,q.uniform(.4,1.3)))
# струя глазури
sm=lambda t,a,b:(lambda q:q*q*(3-2*q))(min(1,max(0,(t-a)/(b-a))))
P=np.zeros((40,20,3)); 
for i in range(40):
    for j in range(20): z_=i/39*6; r=.085+.030*math.exp(-z_*5)+.012*math.sin(z_*3); P[i,j]=(r*math.cos(j/19*6.2832)+.02*math.sin(z_*2),r*math.sin(j/19*6.2832),z_)
jet=grid('jet',P,GL,sub=1)
# свет
def lt(loc,size,pw,col,to): l=area(loc,size,pw,col,to); l.visible_camera=False; return l
lt((-5,-3.5,6.5),2.6,900,(1,.80,.62),(0,0,.8)); lt((5.5,3.5,4),2.2,700,(1,.36,.30),(0,0,.8)); lt((1,6,5.5),3,420,(1,.72,.50),(0,0,1)); lt((3,-7,2.5),3,150,(1,.75,.70),(0,0,.7))
hl=[(lt((0,0,0),.9,34,(1,.84,.70),(0,0,-1)),(-1.0,-1.0,1.1)),(lt((0,0,0),.7,42,(1,.42,.30),(0,0,-1)),(1.1,1.0,.5)),(lt((0,0,0),.5,16,(1,.80,.60),(0,0,-1)),(-.7,1.2,.9))]
for l,o in hl: l.rotation_euler=(Vector((0,0,0))-Vector(o)).to_track_quat('-Z','Y').to_euler()
tall=lt((0,-5.5,9),5,520,(1,.70,.52),(0,0,9)); tall2=lt((4.5,4,8),4,420,(1,.30,.26),(0,0,8))
# камера: t, цель xyz, азимут, подъём, дистанция, крен, фокус, диафрагма
c=cam((0,-8,3),(0,0,1),lens=50); c.rotation_mode='QUATERNION'; c.data.clip_start=.004; c.data.dof.use_dof=True; c.data.sensor_fit='VERTICAL' if RH>RW else 'HORIZONTAL'
c.data.sensor_width=36; c.data.sensor_height=36
WIDE=RW>RH; LAND=Vector((-.02,.27,G[7][0]+.425))
def cz(t):
    k=[(0,14.2),(.09,14.1),(.36,7.2),(.60,5.6),(.70,4.6),(.755,LAND.z)]
    for (a,x),(b_,y) in zip(k,k[1:]):
        if t<=b_: u=(t-a)/(b_-a); u=u*u if b_==.755 else (u*u*(1.6-.6*u) if a==.09 else u); return x+(y-x)*u
    return LAND.z
def slicepose(t):
    o_=sm(t,.79,.87); f=sm(t,.80,.93); return o_,f
def pose(t):
    # вишня
    z_=cz(t); w=sm(t,.09,.70); fr=1-sm(t,.60,.75); hero.location=(LAND.x*(1-fr)+.05*math.sin(t*22)*fr*w,LAND.y*(1-fr)+.05*math.cos(t*19)*fr*w,z_)
    hero.rotation_euler=(w*14*fr+(.10 if t<.09 else 0)*0,w*9*fr,.6+w*6*fr); b_=max(0,t-.755); q_=math.exp(-b_*70)*math.sin(b_*210) if t>.755 else 0; hero.scale=(1+.22*q_,1+.22*q_,1-.30*q_)
    for l,o in hl: l.location=Vector((0,0,z_))+Vector(o); l.data.energy=l.data.get('p',0)*(1-.72*sm(t,.62,.74))
    dust.location=(0,0,-2.2*t); dust.rotation_euler=(0,0,t*1.3)
    for o,a,r,z0,sp_,v in fly:
        u=a+t*2.2*v; o.location=(r*math.cos(u),r*math.sin(u),z0+.5-1.6*t*v-9*sm(t,.40,.58)); o.rotation_euler=tuple(x*t*1.6+x for x in sp_); o.scale=(1-sm(t,.50,.57),)*3
    # коржи и кремы: прилетают, крутятся и ложатся
    S_,f=slicepose(t); th=2*math.pi*0+.95*S_+ (2*math.pi)*f*0
    for i,(bz,(m,q__)) in enumerate(G):
        if i<6:
            a0=.355+i*.030; u=min(1,max(0,(t-a0)/.10)); e=1-(1-u)**2.6;  an=i*2.3+.6; R_=8.5*(1-e); hop=2.2*math.sin(math.pi*min(1,u))**1*(1-.2*i/6)
            L=(R_*math.cos(an),R_*math.sin(an),bz+hop+ .06*math.exp(-max(0,t-a0-.10)*60)*math.sin(max(0,t-a0-.10)*170)); ro=((1-e)*2*math.pi*(1.0),(1-e)*math.pi*(1 if i%2 else -1),(1-e)*4); sc=(1,1,1) if t>a0-.01 else (.001,)*3
        elif i==6:
            e=sm(t,.595,.675); L=(0,0,bz+.004); ro=(0,0,0); sc=(.06+.94*e,.06+.94*e,.10+.90*sm(t,.63,.72)) if t>.592 else (.001,)*3
        else:
            u=min(1,max(0,(t-.655)/.075)); e=1-(1-u)**3; L=(0,0,bz+5.0*(1-e)); ro=(0,0,(1-e)*-7); sc=(.55+.45*e,)*3 if t>.65 else (.001,)*3
        for k,o in enumerate((m,q__)):
            if k and S_>0:
                r_=math.cos(SA)*.75,math.sin(SA)*.75; g=1.75*S_+.55*f; tz=.95*S_+2*math.pi*f; o.location=(math.cos(SA)*g+r_[0]-(r_[0]*math.cos(tz)-r_[1]*math.sin(tz)),math.sin(SA)*g+r_[1]-(r_[0]*math.sin(tz)+r_[1]*math.cos(tz)),L[2]+.45*S_+.10*f); o.rotation_euler=(0,0,tz); o.scale=sc
            else: o.location=L; o.rotation_euler=ro; o.scale=sc
    j=sm(t,.575,.60); jet.location=(0,0,G[6][0]+.06+6.5*(1-j)+7*sm(t,.665,.70)); jet.scale=(1,1,1) if .565<t<.71 else (.001,)*3
def face():
    pose(1); bpy.context.view_layer.update(); M=G[2][1][1].matrix_world; a=SA-SW/2; p=M@Vector((.72*math.cos(a),.72*math.sin(a),.057)); n=(M.to_3x3()@Vector((math.sin(a),-math.cos(a),0))).normalized(); return p,n
for l,o in hl: l.data['p']=l.data.energy
FP,FN=face(); FA=math.atan2(FN.y,FN.x)
D=1.0 if not WIDE else 1.28
K=[ # t   tx ty tz   az    el    d     roll fstop
 (0,   0,0,14.38, -1.75, .05, 1.55*D, 0, .9),(.05, 0,0,14.33, -1.45, .02, 1.42*D, .02,.9),(.10, 0,0,14.15, -1.05,.10,1.50*D,.10,.8),
 (.17, 0,0,13.05, -.35,.55,2.6*D,.9,.5),(.24, 0,0,11.15, .5,1.05,3.6*D,2.4,.4),(.31, 0,0,8.5, 1.3,1.15,4.6*D,4.4,.35),(.37, 0,0,5.2, 2.0,.80,6.6*D,5.9,.35),
 (.43, 0,0,1.6, 2.9,.16,7.4*D,6.283,.4),(.50, 0,0,1.2, 4.2,.10,7.2*D,6.283,.4),(.57, 0,0,1.2, 5.3,.38,7.4*D,6.283,.4),
 (.64, 0,0,1.3, 6.1,.92,6.6*D,6.35,.35),(.70, 0,.05,1.75, 6.6,.62,6.2*D,6.40,.3),(.755, 0,.15,1.95, 7.1,.40,4.3*D,6.283,.3),(.80, .1,-.1,1.05, 7.75,.22,7.6*D,6.25,.4)]
B=FA; 
while B<K[-1][4]+.2: B+=2*math.pi
if B-K[-1][4]>4.5: B-=2*math.pi
K+=[(.87, FP.x*.72,FP.y*.72,1.05, B-.45 if B>7.75 else B+.45,.17,6.4*D,6.283,.4),(.93, FP.x,FP.y,FP.z+.12, B,.06,2.9*D,6.283,.35),(.97, FP.x,FP.y,FP.z, B,.0,.42,6.283,.5),(1, FP.x,FP.y,FP.z, B,0,.05,6.283,2)]
K=np.array(K); K[:,6]=np.log(K[:,6]); 
from scipy.interpolate import PchipInterpolator,CubicSpline
sp1=PchipInterpolator(K[:,0],K[:,1:]); 
def camset(t):
    # лёгкое сглаживание, чтобы камера плыла, а не дёргалась
    w=np.array([.1,.2,.4,.2,.1]); dt=.014*min(1,(1-t)/.08); v=sum(wi*sp1(min(1,max(0,t+k*dt))) for wi,k in zip(w,(-2,-1,0,1,2)))
    T=Vector(v[:3]); az,el,d,ro,fs=v[3],v[4],math.exp(v[5]),v[6],v[7]; c.location=T+Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)))*d
    q_=(T-c.location).to_track_quat('-Z','Y'); from mathutils import Quaternion as Q; q_=q_@Q((0,0,1),ro); 
    if camset.p and camset.p.dot(q_)<0: q_.negate()
    camset.p=q_.copy(); c.rotation_quaternion=q_; c.data.dof.focus_distance=max(.02,d-(.12 if t<.12 else 0)); c.data.dof.aperture_fstop=fs
camset.p=None
mv_=[hero,dust,jet,c]+[f[0] for f in fly]+[o for _,r in G for o in r]+[l for l,_ in hl]
for f in range(N):
    t=f/(N-1); pose(t); camset(t)
    for o in mv_:
        o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_quaternion' if o is c else 'rotation_euler',frame=f); o.keyframe_insert('scale',frame=f)
    c.data.dof.keyframe_insert('focus_distance',frame=f); c.data.dof.keyframe_insert('aperture_fstop',frame=f)
    for l,_ in hl: l.data.keyframe_insert('energy',frame=f)
s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGB'
for f in(range(N) if WH=='all' else map(int,WH.split(','))): s.frame_set(f); shot(f'{OUT}/{f:03d}.png')
