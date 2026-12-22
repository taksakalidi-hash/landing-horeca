import sys,json; sys.path.insert(0,sys.argv[1]); from lib import *
from bpy_extras.object_utils import world_to_camera_view as wcv
out,which,res,spp=sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]); var=sys.argv[6] if len(sys.argv)>6 else 'cherry'
V={'cherry':dict(b1=(.075,.022,.010),b2=(.80,.50,.20),jam=(.42,.003,.012),glz=(.40,.004,.014),cr=(.93,.86,.76),fr=(.36,.002,.010)),
   'choc':dict(b1=(.045,.014,.007),b2=(.075,.024,.011),jam=(.50,.20,.045),glz=(.040,.012,.006),cr=(.40,.19,.085),fr=(.09,.028,.012)),
   'pist':dict(b1=(.30,.36,.055),b2=(.80,.52,.22),jam=(.62,.015,.055),glz=(.42,.52,.13),cr=(.95,.90,.80),fr=(.62,.014,.05))}[var]
s=reset(res,res,spp,(1,.97,.95),.55); s.cycles.max_bounces=6; s.cycles.adaptive_threshold=.06
area((-5,-4,7),3,500,(1,.96,.91)); area((6,-3,4),3,120,(1,.88,.84)); area((1,6,6),4,330)
rnd=np.random.default_rng(5)
def crumb(n,c):
    m=mat(n,c,.85); t=m.node_tree; N=t.nodes.new; p=t.nodes['Principled BSDF']; tc=N('ShaderNodeTexCoord'); v=N('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=17; z=N('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=34; z.inputs['Detail'].default_value=5
    ad=N('ShaderNodeMixRGB'); ad.blend_type='MULTIPLY'; ad.inputs[0].default_value=1; r=N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.05; r.color_ramp.elements[1].position=.34; b=N('ShaderNodeBump'); b.inputs['Strength'].default_value=.75; b.inputs['Distance'].default_value=.045
    L=t.links.new; L(tc.outputs['Object'],v.inputs['Vector']); L(tc.outputs['Object'],z.inputs['Vector']); L(v.outputs['Distance'],r.inputs[0]); L(r.outputs[0],ad.inputs[1]); L(z.outputs[0],ad.inputs[2]); L(ad.outputs[0],b.inputs['Height']); L(b.outputs[0],p.inputs['Normal'])
    c2=N('ShaderNodeMixRGB'); c2.inputs[1].default_value=(*[x*.50 for x in c],1); c2.inputs[2].default_value=(*[min(1,x*1.12) for x in c],1); L(ad.outputs[0],c2.inputs[0]); L(c2.outputs[0],p.inputs['Base Color']); return m
B1,B2=crumb('b1',V['b1']),crumb('b2',V['b2']); CR=mat('cr',V['cr'],.42,0,Subsurface_Weight=.12); JAM=mat('jam',V['jam'],.10,0,Coat_Weight=.6); GL=mat('gl',V['glz'],.10,0,Coat_Weight=.7); FR=mat('fr',V['fr'],.09,0,Coat_Weight=.8); ST=mat('st',(.10,.055,.015),.6); LF=mat('lf',(.06,.22,.035),.45); CH=mat('ch',(.045,.014,.007),.25,0,Coat_Weight=.4); PO=mat('po',(.93,.91,.90),.13,0,Coat_Weight=.6)
SA,SW=math.radians(-68),math.radians(45)   # куда смотрит кусочек и его ширина
def wedge(prof,a0,a1,m,mod=None,n=None):
    n=n or int(abs(a1-a0)/(2*math.pi)*220)+2; k=len(prof); vs=[]
    for i in range(n):
        a=a0+(a1-a0)*i/(n-1)
        for r,z in prof:
            if mod: r,z=mod(a,r,z)
            vs.append((r*math.cos(a),r*math.sin(a),z))
    f=[(i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n-1) for j in range(k)]+[tuple(range(k))[::-1],tuple((n-1)*k+j for j in range(k))]
    me=bpy.data.meshes.new('w'); me.from_pydata(vs,[],f); me.validate(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=.7); me.materials.append(m); o=bpy.data.objects.new('w',me); bpy.context.collection.objects.link(o)
    import bmesh; b=bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(me); b.free(); return o
def disc(R,h,rd=.05): return [(0,0),(R-rd,0)]+[(R-rd+rd*math.sin(t),rd-rd*math.cos(t)) for t in np.linspace(.3,1.57,5)]+[(R-rd+rd*math.cos(t),h-rd+rd*math.sin(t)) for t in np.linspace(0,1.57,6)]+[(0,h)]
R=1.22; layers=[]; z=0
def cream(sd): return lambda a,r,z:(r*(1+(.030*math.sin(a*9+sd)+.022*math.sin(a*17+sd*2)+.012*math.sin(a*31))*(r>.9)),z)
def drip(a,r,z):
    if r>1.0 and z<.0: return r,z*(.55+.45*math.sin(a*8+.6)+.30*math.sin(a*13+2)+.18*math.sin(a*5))*(1.0) if (.55+.45*math.sin(a*8+.6)+.30*math.sin(a*13+2)+.18*math.sin(a*5))>.12 else z*.12
    return r,z
gp=[(0,0),(R-.02,0),(R+.005,-.10),(R+.01,-.25),(R+.03,-.40),(R+.055,-.38),(R+.062,-.24),(R+.06,-.08),(R+.045,.03),(R,.075),(R-.08,.09),(0,.09)]
spec=[(disc(R,.34),B1,None,.34),(disc(R*.985,.17,.08),CR,cream(1),.17),(disc(R*.97,.11,.05),JAM,cream(3),.11),(disc(R,.32),B2,None,.32),(disc(R*.985,.17,.08),CR,cream(5),.17),(disc(R,.34),B1,None,.34),(gp,GL,drip,.09)]
for prof,m,mod,h in spec:
    layers.append((z,[wedge(prof,SA+SW/2,SA-SW/2+2*math.pi,m,mod),wedge(prof,SA-SW/2,SA+SW/2,m,mod)])); z+=h
# украшения: розетки, вишни, листья, шоколад
main,sl=[],[]
def ball(x,y,z,r,m):
    n,k=40,24; a=np.linspace(0,2*np.pi,n,endpoint=False)[:,None]; t=np.linspace(1e-3,np.pi-1e-3,k)[None]; rr=r*np.sin(t)*(1+.05*np.cos(a)); zz=r*(np.cos(t)*.95-.22*np.exp(-(t/.45)**2)); o=grid('b',np.stack(np.broadcast_arrays(rr*np.cos(a),rr*np.sin(a),zz),-1),m,closeu=True,sub=1); o.location=(x,y,z); o.rotation_euler=(rnd.uniform(-.3,.3),rnd.uniform(-.3,.3),rnd.uniform(0,6)); return o
def stem(x,y,z,l,bx,by):
    t=np.linspace(0,1,14)[:,None]; a=np.linspace(0,2*np.pi,9)[None]; r=.012+.010*(t>.95); return grid('s',np.stack(np.broadcast_arrays(x+bx*t**2+r*np.cos(a),y+by*t**2+r*np.sin(a),z+l*t),-1),ST)
def leaf(x,y,z,a,l):
    u=np.linspace(0,1,24)[:,None]; v=np.linspace(-1,1,13)[None]; w=.36*l*np.sin(np.pi*u**.8)**.8*(1+.05*np.cos(u*50)); q=u*l; P=np.stack(np.broadcast_arrays(q,v*w,.35*l*u-.25*l*u**2+.10*l*np.abs(v)*np.sin(np.pi*u)+.012*np.cos(u*26-np.abs(v)*5)),-1); o=grid('l',P,LF,sub=1,thick=.006); o.location=(x,y,z); o.rotation_euler=(0,0,a); return o
for i in range(8):
    a=SA+i*math.pi/4; x,y=.88*math.cos(a),.88*math.sin(a); L=sl if i==0 else main
    A=np.linspace(0,2*np.pi,96,endpoint=False)[:,None]; q=np.linspace(0,1,40)[None]; rr=.235*(1-q)**.62*(1+.10*np.sin(q*19)); P=np.stack(np.broadcast_arrays(rr*(1+.17*np.cos(7*(A+q*2.4)))*np.cos(A),rr*(1+.17*np.cos(7*(A+q*2.4)))*np.sin(A),q*.27),-1)
    o=grid('ro',P,CR,closeu=True,sub=1); o.location=(x,y,.085); L.append(o); L.append(ball(x,y,.40,.155,FR)); L.append(stem(x,y,.51,.40,.10*math.cos(a+1),.10*math.sin(a+1)))
for x,y,r in((-.10,.18,.17),(.20,.30,.155),(.02,.46,.15),(-.30,.02,.15)): main.append(ball(x,y,.085+r*.95,r,FR))
main.append(ball(-.02,.27,.42,.16,FR)); main.append(stem(-.02,.27,.54,.46,-.14,.06))
for x,y,a,l in((.22,.10,-.5,.36),(-.30,.25,2.6,.36),(.24,.42,.5,.30)): main.append(leaf(x,y,.12,a,l))
for x,y,a,t,h in((-.18,.52,.4,.25,.62),(.30,.56,-.5,-.2,.52)):
    p=np.array([[-.17,0,0],[.15,0,0],[.20,0,h*.7],[.02,0,h],[-.14,0,h*.8]]); me=bpy.data.meshes.new('sh'); me.from_pydata([tuple(q) for q in p],[],[(0,1,2,3,4)]); me.materials.append(CH); o=bpy.data.objects.new('sh',me); bpy.context.collection.objects.link(o); mm=o.modifiers.new('t','SOLIDIFY'); mm.thickness=.022; o.location=(x,y,.08); o.rotation_euler=(t,0,a); main.append(o)
layers.append((z,[main,sl])); 
G=[]
for i,(bz,(a,b)) in enumerate(layers):
    row=[]
    for part in(a,b):
        e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e)
        for o in(part if isinstance(part,list) else [part]): o.parent=e
        row.append(e)
    G.append((bz,row))
lathe('stand',[(.001,-.86),(.62,-.86),(.66,-.83),(.60,-.78),(.26,-.70),(.13,-.55),(.12,-.36),(.20,-.20),(.40,-.12),(1.56,-.09),(1.66,-.05),(1.67,.015),(1.63,.01),(1.55,-.02),(.001,-.02)],PO,128,sub=1)
catcher(-.86,40)
c=cam((0,-8,3),(0,0,1),lens=62); H=z
sm=lambda t,a,b:(lambda q:q*q*(3-2*q))(min(1,max(0,(t-a)/(b-a))))
def pose(t):
    e=sm(t,.06,.40)-sm(t,.56,.80); sl=sm(t,.83,1); az=math.radians(-104+46*sm(t,0,.42)+22*t-58*sm(t,.55,.95)); 
    for i,(bz,(m,q)) in enumerate(G):
        dz=e*(.20+i*.44)+( .22*e if i==7 else 0); w=e*.05*math.sin(i*2.1+t*9)
        for k,o in enumerate((m,q)):
            th=.95*sl*k+e*.12*math.sin(i*1.7); px,py=math.cos(SA)*.75,math.sin(SA)*.75; g=1.45*sl*k; kk=1 if sl*k else 0
            o.location=(math.cos(SA)*g+kk*(px-(px*math.cos(th)-py*math.sin(th))),math.sin(SA)*g+kk*(py-(px*math.sin(th)+py*math.cos(th))),bz+dz+.22*sl*k); o.rotation_euler=(w,w*.6,th)
    el=math.radians(21-9*e+3*sl); d=9.1+6.3*e+.5*sl; tz=.66+1.72*e-.06*sl; tx=.42*sl
    T=Vector((math.cos(SA)*tx,math.sin(SA)*tx,tz)); c.location=T+Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)))*d; c.rotation_euler=(T-c.location).to_track_quat('-Z','Y').to_euler(); bpy.context.view_layer.update()
    rt=Vector((-math.sin(az),math.cos(az),0)); o=[]
    for i,(bz,(m,_)) in enumerate(G):
        h=[.17,.085,.055,.16,.085,.17,.04,.35][i]; z_=m.location.z+h; row=[]
        for sg in(-1,1): p=wcv(s,c,Vector((0,0,z_))+rt*sg*(R*.97 if i<7 else .85)); row+=[round(p.x,4),round(1-p.y,4)]
        o.append(row)
    return o
N=64
if which=='pos': json.dump([pose(i/(N-1)) for i in range(N)],open(out+'/pos.json','w'))
elif which=='still': pose(0); shot(f'{out}/{var}.png')
else:
    for f in map(int,which.split(',')): pose(f/(N-1)); shot(f'{out}/f{f:03d}.png')
