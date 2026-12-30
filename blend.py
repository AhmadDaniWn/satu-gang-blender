import bpy,bmesh,gzip,json,math,sys,time,pathlib
from mathutils import Matrix,Vector
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
d=pathlib.Path(args[0]); out=pathlib.Path(args[1]); out.mkdir(exist_ok=True); frames=[int(x) for x in args[2].split(',')]
SAMPLES=int(args[3]) if len(args)>3 else 24
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; C=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=SAMPLES; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.08; cy.use_denoising=True
cy.max_bounces=5; cy.diffuse_bounces=3; cy.glossy_bounces=2; sc.render.use_persistent_data=True
sc.render.resolution_x=1080; sc.render.resolution_y=1920; sc.render.resolution_percentage=int(__import__("os").environ.get("PCT","100")); sc.render.image_settings.file_format='PNG'
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.15
def lin(h): 
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
# jenis permukaan: (roughness, skala noise, variasi warna, tinggi bump)
JENIS={'#a9a298':(.85,9,.22,.35),'#7c8f55':(.95,14,.45,.6),'#8d8478':(.8,8,.2,.3),'#3d4a4a':(.15,3,.1,.02),'#e9dcc0':(.9,18,.08,.18),'#cfe0d6':(.9,18,.08,.18),'#eecfb4':(.9,18,.08,.18),'#d9c9a8':(.9,18,.1,.2),'#cfd6ea':(.9,18,.08,.18),
 '#8a4a3a':(.6,6,.3,.4),'#a8553f':(.6,6,.3,.4),'#6b6f78':(.45,6,.2,.3),'#8a6a44':(.55,3,.35,.25),'#c9a46a':(.45,3,.3,.15),'#5a3d2c':(.55,4,.35,.25),'#b5643f':(.7,12,.2,.2),'#3f7a3a':(.75,7,.55,.9),'#c8362f':(.25,2,.03,0),'#3f7fc4':(.3,2,.03,0),'#1c1c20':(.5,30,.2,.2)}
MATS={}
def mat(col):
    if col in MATS: return MATS[col]
    m=bpy.data.materials.new(col); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; base=lin(col)
    rough,skala,var,bump=JENIS.get(col.lower(),(.72,45,.1,.08))
    b.inputs['Roughness'].default_value=rough; b.inputs['Base Color'].default_value=base
    geo=nt.nodes.new('ShaderNodeNewGeometry') if col.lower() in JENIS else nt.nodes.new('ShaderNodeTexCoord')
    nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=skala; nz.inputs['Detail'].default_value=6
    nt.links.new(geo.outputs['Position' if col.lower() in JENIS else 'Object'],nz.inputs['Vector'])
    mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value=.3; mr.inputs['From Max'].default_value=.7; mr.inputs['To Min'].default_value=1-var; mr.inputs['To Max'].default_value=1+var*.5
    nt.links.new(nz.outputs['Fac'],mr.inputs['Value'])
    mix=nt.nodes.new('ShaderNodeVectorMath'); mix.operation='SCALE'; mix.inputs[0].default_value=base[:3]
    nt.links.new(mr.outputs['Result'],mix.inputs['Scale']); nt.links.new(mix.outputs[0],b.inputs['Base Color'])
    if bump:
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.04
        nt.links.new(nz.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    MATS[col]=m; return m
FM={}
def facemat(i):
    if i in FM: return FM[i]
    m=bpy.data.materials.new(i); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.55
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(str((d/'muka'/f'{i}.png').resolve())); t.extension='CLIP'
    nt.links.new(t.outputs['Color'],b.inputs['Base Color']); nt.links.new(t.outputs['Alpha'],b.inputs['Alpha']); FM[i]=m; return m
ME={}
def mesh(k):
    if k in ME: return ME[k]
    V=[];F=[]
    if k=='ring':
        w,h,dp,r,tp=.8,.78,.2,.1,1
    else: w,h,dp,r,tp=[float(x) for x in k.split(',')]
    half=[w/2,h/2,dp/2]; r=min(r,*half); N=8; idx={}
    def vert(q):
        inner=[max(-(half[m]-r),min(half[m]-r,q[m])) for m in range(3)]
        n=Vector([q[m]-inner[m] for m in range(3)])
        p=Vector(inner)+(n.normalized()*r if r and n.length>1e-9 else Vector((0,0,0))) if r else Vector(q)
        t=1+(tp-1)*(p[1]/(h or 1)+.5); p.x*=t; p.z*=t
        key=tuple(round(v,5) for v in p)
        if key not in idx: idx[key]=len(V); V.append(key)
        return idx[key]
    for a in range(3):
        for s in (-1,1):
            b,c=(a+1)%3,(a+2)%3
            def at(i,j):
                q=[0,0,0]; q[a]=s*half[a]; q[b]=(i/N*2-1)*half[b]; q[c]=(j/N*2-1)*half[c]; return vert(q)
            for i in range(N):
                for j in range(N):
                    f=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)]
                    if s<0: f=f[::-1]
                    u=[]
                    for x in f:
                        if x not in u: u.append(x)
                    if len(u)>2: F.append(u)
    me=bpy.data.meshes.new(k); me.from_pydata(V,[],F); me.validate()
    for p in me.polygons: p.use_smooth=True
    me.materials.append(None); ME[k]=me; return me
def plane(i,size):
    k=f'muka{i}{size}'
    if k in ME: return ME[k]
    h=size/2; me=bpy.data.meshes.new(k); me.from_pydata([(-h,-h,0),(h,-h,0),(h,h,0),(-h,h,0)],[],[(0,1,2,3)])
    uv=me.uv_layers.new()
    for n,c in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[n].uv=c
    me.materials.append(facemat(i)); ME[k]=me; return me
# langit, matahari, kamera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']
tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,1,2.6); nt.links.new(tc.outputs['Generated'],mp.inputs['Vector'])
nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=3.2; nz.inputs['Detail'].default_value=10; nz.inputs['Roughness'].default_value=.62; nt.links.new(mp.outputs[0],nz.inputs['Vector'])
rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.47; rp.color_ramp.elements[1].position=.68; rp.color_ramp.elements[0].color=(.28,.47,.82,1); rp.color_ramp.elements[1].color=(1.1,1.08,1.04,1)
nt.links.new(nz.outputs['Fac'],rp.inputs['Fac']); nt.links.new(rp.outputs['Color'],bg.inputs['Color']); bg.inputs['Strength'].default_value=.85
su=bpy.data.lights.new('s','SUN'); su.energy=3.6; su.color=(1,.88,.68); su.angle=math.radians(3)
so=bpy.data.objects.new('s',su); sc.collection.objects.link(so); so.rotation_euler=(C.to_3x3()@Vector((.62,.66,.42))).to_track_quat('Z','Y').to_euler()
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.sensor_fit='VERTICAL'
pool=[]
for f in frames:
    t0=time.time(); r=json.load(gzip.open(d/f'{f:05d}.json.gz','rt'))
    for n,it in enumerate(r['it']):
        kind,M,col=it[0],it[1],it[2]
        me=plane(col,it[3]) if kind=='muka' else mesh(kind)
        if n==len(pool):
            o=bpy.data.objects.new('o',me); sc.collection.objects.link(o); pool.append(o)
        o=pool[n]; o.data=me; o.hide_render=False
        if kind!='muka':
            o.material_slots[0].link='OBJECT'; o.material_slots[0].material=mat(col)
        Mt=Matrix([[M[c*4+i] for c in range(4)] for i in range(4)])
        o.matrix_world=C@Mt
    for o in pool[len(r['it']):]: o.hide_render=True
    e=C.to_3x3()@Vector(r['cam']['e']); c=C.to_3x3()@Vector(r['cam']['c'])
    co.location=e; co.rotation_euler=(c-e).to_track_quat('-Z','Y').to_euler(); cam.angle_y=math.radians(r['cam']['fv'])
    cam.dof.use_dof=True; cam.dof.focus_distance=(c-e).length; cam.dof.aperture_fstop=.7 if r['dof'] else 2.2
    sc.render.filepath=str((out/f'{f:05d}.png').resolve()); bpy.ops.render.render(write_still=True)
    print(f'frame {f}: {time.time()-t0:.1f} s',flush=True)
