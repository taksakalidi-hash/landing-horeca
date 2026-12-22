import sys; sys.path.insert(0,sys.argv[1]); from lib import *
out,which,q=sys.argv[2],sys.argv[3],float(sys.argv[4]); rnd=np.random.default_rng(3)
s=reset(int(1080*q),int(900*q),110 if q==1 else 40,ws=.9)
nt=s.world.node_tree; tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],rp.inputs[0]); nt.links.new(rp.outputs[0],nt.nodes['Background'].inputs[0])
el=rp.color_ramp.elements; el[0].position=0;el[0].color=(.30,.27,.27,1); el[1].position=1; el[1].color=(1,.97,.93,1)
for p,c in((.18,(.10,.08,.09,1)),(.34,(.95,.86,.80,1)),(.55,(.55,.50,.50,1))): e=el.new(p); e.color=c
area((-4,-3,6),2.5,330,(1,.96,.9)); area((5,-2,3),2,110,(1,.85,.75)); area((0,5,4),4,160); cam((0,-9.6,4.9),(0,0,1.02),lens=66)
silver=mat('silver',(.86,.86,.88),.10,1); gold=mat('gold',(.86,.56,.20),.2,1); porc=mat('porc',(.93,.92,.90),.12,0,Coat_Weight=.5); red=mat('red',(.55,.008,.02),.3); cream=mat('cream',(.95,.88,.78),.5,0,Subsurface_Weight=.15); cherry=mat('cherry',(.42,.004,.015),.12,0,Coat_Weight=.6); green=mat('fir',(.025,.13,.055),.55); choc=mat('glaze',(.50,.010,.025),.13,0,Coat_Weight=.5); wine=mat('wine',(.30,.004,.02),.08); brown=mat('stem',(.12,.05,.02),.6)
glass=mat('glass',(1,1,1),.02,0,Transmission_Weight=1.,IOR=1.18)
def mv(o,x,y,z=0): o.location=(x,y,z); return o
def dome(R=1.18,h=1.34,z0=.16):
    p=[(R+.10,z0),(R+.12,z0+.03),(R+.05,z0+.06)]+[(R*math.cos(t)**.85,z0+.08+h*math.sin(t)) for t in np.linspace(0,1.555,40)]+[(0.001,z0+.08+h)]
    lathe('cloche',p,silver,128,sub=1); z=z0+.08+h; lathe('knob',[(.001,z-.02),(.09,z),(.06,z+.05),(.05,z+.10),(.12,z+.17),(.15,z+.25),(.12,z+.33),(.05,z+.37),(.001,z+.38)],gold,48,sub=1)
if which=='lid': dome()
else:
    catcher(0)
    lathe('plate',[(.001,.06),(1.0,.06),(1.12,.09),(1.5,.17),(1.55,.19),(1.54,.21),(1.45,.19),(1.1,.12),(1.0,.10),(.001,.10)],porc,128,sub=1); lathe('rim',[(1.50,.192),(1.555,.205),(1.56,.19),(1.50,.176)],gold,128)
    # торт
    lathe('cake',[(.001,.12),(.72,.12),(.78,.15),(.78,.72),(.74,.79),(.001,.80)],cream,96,sub=1)
    a=np.linspace(0,2*np.pi,160,endpoint=False)[:,None]; dr=(.20+.13*np.sin(a*7)+.07*np.sin(a*13+1)+.05*np.sin(a*4+2)); L=np.linspace(0,1,40)[None]; top=L<.55; r=np.where(top,.79*L/.55,.80+.018*np.sin((L-.55)/.45*np.pi)); z=np.where(top,.825,.825-(np.clip(L-.55,0,1)/.45)*dr*1.35); r=np.where(L>.985,.775,r)
    grid('glaze',np.stack(np.broadcast_arrays(r*np.cos(a),r*np.sin(a),z),-1),choc,closeu=True,sub=1)
    def ball(x,y,z,r,m): bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,radius=r,location=(x,y,z)); o=bpy.context.object; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
    def stick(p,q_,r,m):
        p,q_=Vector(p),Vector(q_); bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=r,radius2=r*.4,depth=(q_-p).length,location=(p+q_)/2); o=bpy.context.object; o.rotation_euler=(q_-p).to_track_quat('Z','Y').to_euler(); o.data.materials.append(m)
    for i in range(7):
        b=i*2*math.pi/7+.2; x,y=.53*math.cos(b),.53*math.sin(b)
        lathe('swirl',[(.001,0),(.15,0),(.17,.04),(.13,.09),(.10,.12),(.001,.13)],cream,24,sub=1).location=(x,y,.82); ball(x,y,1.0,.105,cherry); stick((x,y,1.09),(x+.10,y,1.33),.011,brown)
    ball(0,-.03,.93,.12,cherry); ball(.17,.06,.92,.11,cherry); ball(-.14,.10,.92,.11,cherry)
    # свечи
    for x,y,h in((-2.0,.5,1.75),(1.95,.62,1.45)):
        mv(lathe('hold',[(.001,0),(.36,0),(.38,.03),(.30,.07),(.10,.10),(.07,.20),(.13,.27),(.17,.40),(.13,.42),(.001,.40)],gold,64,sub=1),x,y); mv(lathe('cand',[(.001,.38),(.125,.38),(.105,.38+h),(.07,.40+h),(.001,.385+h)],red,48,sub=1),x,y); stick((x,y,.38+h),(x,y,.50+h),.012,brown)
        fm=bpy.data.materials.new('fl'); fm.use_nodes=True; fm.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.42,.05,1); fm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.95; fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.02,.01,.0,1)
        mv(lathe('flame',[(.001,0),(.06,.05),(.082,.12),(.06,.24),(.025,.36),(.001,.44)],fm,32,sub=1),x,y,.45+h)
    # бокалы
    for x,y in((-1.25,1.35),(1.28,1.4)):
        g=[(.001,0),(.40,0),(.41,.02),(.10,.05),(.035,.12),(.032,.85),(.09,.95),(.32,1.10),(.43,1.36),(.42,1.62),(.35,1.92),(.335,1.92),(.405,1.62),(.415,1.36),(.31,1.12),(.06,.98),(.001,.97)]
        mv(lathe('gl',g,glass,72,sub=1),x,y); mv(lathe('wn',[(.001,.985),(.06,.995),(.30,1.13),(.405,1.36),(.408,1.45),(.001,1.45)],wine,72,sub=1),x,y)
    # еловые веточки и ягоды
    V,F=[],[]
    def needle(p,d,l,w):
        p,d=np.array(p),np.array(d)/np.linalg.norm(d); u=np.cross(d,(.1,.2,1)); u/=np.linalg.norm(u); w_=np.cross(d,u); i=len(V)
        for t_,ww in((0,w*.6),(.4,w),(1,w*.15)):
            for c_ in range(4): b=c_*math.pi/2; V.append((p+d*l*t_+ww*(u*math.cos(b)+w_*math.sin(b))).tolist())
        for k in(0,4): F.extend([(i+k+c_,i+k+(c_+1)%4,i+k+4+(c_+1)%4,i+k+4+c_) for c_ in range(4)])
    def sprig(x,y,a,Ln,bend):
        n=int(Ln*42); p=np.array([x,y,.10])
        for i in range(n):
            t=i/n; d=np.array([math.cos(a),math.sin(a),.10-.12*t]); p=p+d*Ln/n; a+=bend/n; needle(p,d,Ln/n*2,.022)
            for k in range(5):
                b=rnd.uniform(-.25,math.pi+.25); sd=np.array([-math.sin(a)*math.cos(b),math.cos(a)*math.cos(b),math.sin(b)]); needle(p,d*.75+sd*.8,(.30*(1-t*.55))*rnd.uniform(.85,1.1),.013)
    for x,y,a,l,b in((-1.35,-.75,3.5,1.35,-.5),(-1.30,-.95,3.95,1.15,.4),(-1.5,-.4,2.9,1.2,-.3),(1.35,-.75,-.35,1.35,.5),(1.30,-.95,-.8,1.15,-.4),(1.5,-.4,.25,1.2,.3)): sprig(x,y,a,l,b)
    me=bpy.data.meshes.new('fir'); me.from_pydata(V,[],F); o=bpy.data.objects.new('fir',me); bpy.context.collection.objects.link(o); me.materials.append(green)
    for x,y,r in((-1.62,-.92,.12),(-1.42,-1.10,.11),(-1.80,-1.12,.10),(1.62,-.92,.12),(1.42,-1.10,.11),(1.80,-1.12,.10)): ball(x,y,r+.1,r,cherry)
shot(f'{out}/{which}.png')
