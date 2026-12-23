import bpy,bmesh,math,numpy as np,json
from mathutils import Vector as V, Matrix as M, Euler, noise
from mathutils.bvhtree import BVHTree
pi=math.pi
bpy.ops.wm.read_factory_settings(use_empty=True)
MATS={}
for n,c in dict(milk=(.93,.93,.94),black=(.02,.015,.015),ice=(.5,.8,.95),chrome=(.8,.8,.82),red=(.75,.03,.02),glass=(.8,.93,1),screen=(.05,.05,.06)).items():
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes.get('Principled BSDF'); b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=.18 if n!='chrome' else .08; b.inputs['Metallic'].default_value=1 if n=='chrome' else 0; MATS[n]=m
PARTS=[]
def R(x=0,y=0,z=0): return Euler((math.radians(x),math.radians(y),math.radians(z))).to_matrix().to_4x4()
def T(x=0,y=0,z=0): return M.Translation((x,y,z))
def add(bm,mat,mx=None,bev=0,seg=3,smooth=35,name='p'):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob); me.materials.append(MATS[mat])
    if mx is not None: ob.matrix_world=mx
    if bev:
        b=ob.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(28); b.use_clamp_overlap=True
    ob['smooth']=smooth; PARTS.append(ob); return ob
def box(sx,sy,sz,mat,mx=None,bev=.04,seg=4):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts); return add(bm,mat,mx,bev,seg)
def rrect(w,h,r,n=8):
    p=[]
    for cx,cy,a in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): t=math.radians(a+90*i/n); p.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return p
def slab(pts,d,mat,mx=None,bev=.03,seg=4):      # outline in XZ, thickness along Y
    bm=bmesh.new(); f=bm.faces.new([bm.verts.new((x,-d/2,z)) for x,z in pts]); e=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,d,0),verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return add(bm,mat,mx,bev,seg)
def lathe(prof,mat,mx=None,n=72,smooth=40,closed=False,flip=None):  # profile (r,z), axis Z
    bm=bmesh.new(); rings=[]
    for r,z in prof: rings.append([bm.verts.new((r*math.cos(2*pi*i/n),r*math.sin(2*pi*i/n),z)) for i in range(n)] if r>1e-5 else [bm.verts.new((0,0,z))])
    rr=rings+([rings[0]] if closed else [])
    for a,b in zip(rr,rr[1:]):
        for i in range(n):
            j=(i+1)%n
            if len(a)==1 and len(b)==1: continue
            if len(a)==1: bm.faces.new((a[0],b[j],b[i]))
            elif len(b)==1: bm.faces.new((a[i],a[j],b[0]))
            else: bm.faces.new((a[i],a[j],b[j],b[i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if flip is not None:   # open shell: +1 faces outward, -1 faces the axis
        bm.normal_update(); f=max(bm.faces,key=lambda q:q.calc_center_median().to_2d().length); c=f.calc_center_median(); out=f.normal.x*c.x+f.normal.y*c.y
        if out*flip<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    return add(bm,mat,mx,smooth=smooth)
def rnd(prof,r=.03,n=4):   # round the corners of a profile polyline
    out=[prof[0]]
    for a,b,c in zip(prof,prof[1:],prof[2:]):
        a,b,c=(np.array(q,float) for q in(a,b,c)); u=a-b; w=c-b; lu,lw=np.linalg.norm(u),np.linalg.norm(w); k=min(r,lu*.45,lw*.45); p0=b+u/lu*k; p1=b+w/lw*k
        for i in range(n+1): t=i/n; out.append(tuple((1-t)**2*p0+2*t*(1-t)*b+t*t*p1))
    return out+[prof[-1]]
def cyl(r,h,mat,mx=None,bev=.03,n=56): return lathe(rnd([(0,-h/2),(r,-h/2),(r,h/2),(0,h/2)],bev),mat,mx,n)
def torus(R0,r,mat,mx=None,n=80,k=18): return lathe([(R0+r*math.cos(2*pi*i/k),r*math.sin(2*pi*i/k)) for i in range(k)],mat,mx,n,closed=True,smooth=80)
def ball(r,mat,mx=None,n=48,k=28,sq=1): return lathe([(r*math.sin(pi*i/k),-r*sq*math.cos(pi*i/k)) for i in range(k+1)],mat,mx,n,smooth=80)
def tube(pts,r,mat,mx=None,closed=False,k=14,flat=1,taper=None,caps=True):
    P=[V(p) for p in pts]; n=len(P); bm=bmesh.new(); rings=[]; up=None
    for i,p in enumerate(P):
        t=((P[(i+1)%n]-P[i-1]) if closed or 0<i<n-1 else (P[1]-P[0] if i==0 else P[-1]-P[-2])).normalized()
        if up is None: up=V((0,0,1)) if abs(t.z)<.9 else V((0,1,0))
        s=t.cross(up).normalized(); up=s.cross(t).normalized(); q=r*(taper(i/(n-1)) if taper else 1)
        rings.append([bm.verts.new(p+(s*math.cos(2*pi*j/k)+up*math.sin(2*pi*j/k)*flat)*q) for j in range(k)])
    for a,b in list(zip(rings,rings[1:]))+([(rings[-1],rings[0])] if closed else []):
        for j in range(k): bm.faces.new((a[j],a[(j+1)%k],b[(j+1)%k],b[j]))
    if not closed and caps:
        for ring,sg,i in((rings[0],-1,0),(rings[-1],1,-1)):
            t=(P[1]-P[0] if i==0 else P[-1]-P[-2]).normalized()*sg; c=P[i]; prev=ring
            q=r*(taper(0 if i==0 else 1) if taper else 1)
            for a in(30,60): nr=[bm.verts.new(c+(v.co-c)*math.cos(math.radians(a))+t*q*min(1,flat)*math.sin(math.radians(a))) for v in ring]; [bm.faces.new((prev[j],prev[(j+1)%k],nr[(j+1)%k],nr[j])) for j in range(k)]; prev=nr
            tip=bm.verts.new(c+t*q*min(1,flat)); [bm.faces.new((prev[j],prev[(j+1)%k],tip)) for j in range(k)]
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return add(bm,mat,mx,smooth=80)
def sdf(fn,lo,hi,step,mat,mx=None,smooth=80,dec=1):
    from skimage.measure import marching_cubes
    ax=[np.arange(a,b+step,step) for a,b in zip(lo,hi)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); d=fn(G); v,f,_,_=marching_cubes(d,0,spacing=(step,)*3); v+=np.array(lo)
    # snap to the true surface
    for _ in range(3):
        h=step*.4; g=np.stack([fn(v+np.eye(3)[i]*h)-fn(v-np.eye(3)[i]*h) for i in range(3)],-1)/(2*h); v-=fn(v)[:,None]*g/np.maximum((g**2).sum(1),.2)[:,None]
    bm=bmesh.new(); vs=[bm.verts.new(p) for p in v]; [bm.faces.new((vs[a],vs[b],vs[c])) for a,b,c in f if len({a,b,c})==3]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); ob=add(bm,mat,mx,smooth=smooth)
    if dec<1: m=ob.modifiers.new('d','DECIMATE'); m.ratio=dec
    return ob
def text(s,size,depth,mat,mx=None,bev=.012):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.font=bpy.data.fonts.load('/home/claude/x/t3/k.ttf',check_existing=True); c.size=size; c.extrude=depth/2; c.bevel_depth=bev; c.bevel_resolution=2; c.align_x='CENTER'; c.align_y='CENTER'; c.resolution_u=6
    o=bpy.data.objects.new('t',c); bpy.context.scene.collection.objects.link(o); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); return add(bm,mat,(mx or M())@R(90),smooth=30)
OUT={}
def finish(name,edge=.16,scale=1,center=None):
    """bake modifiers, subdivide long edges, ray-traced ambient occlusion per vertex, join by material"""
    dg=bpy.context.evaluated_depsgraph_get(); tris=[]; meshes=[]
    for ob in PARTS:
        me=bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); me.transform(ob.matrix_world); bm=bmesh.new(); bm.from_mesh(me)
        if ob.matrix_world.determinant()<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
        bm.normal_update()
        ang=math.radians(ob['smooth'])
        for f in bm.faces: f.smooth=True
        for e in bm.edges: e.smooth=not(len(e.link_faces)==2 and e.calc_face_angle(0)>ang)
        for _ in range(4):
            L=[e for e in bm.edges if e.calc_length()>edge]
            if not L: break
            bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); L=[e for e in bm.edges if e.calc_length()>edge]; bmesh.ops.subdivide_edges(bm,edges=L,cuts=1,use_grid_fill=True)
        bmesh.ops.triangulate(bm,faces=bm.faces); bm.to_mesh(me); bm.free(); meshes.append((me,ob.data.materials[0].name if ob.data.materials else 'milk'))
    vs=[];fs=[];o=0
    for me,mt in meshes:
        if mt!='glass': vs+= [v.co.copy() for v in me.vertices]; fs+=[[i+o for i in p.vertices] for p in me.polygons]; o+=len(me.vertices)
    tree=BVHTree.FromPolygons(vs,fs); rng=np.random.default_rng(1); K=40; u=(np.arange(K)+.5)/K; ph=np.arange(K)*2.399963; H=[V((math.sqrt(a)*math.cos(p),math.sqrt(a)*math.sin(p),math.sqrt(1-a))) for a,p in zip(u,ph)]
    lo=np.min([v[:] for v in vs],0); hi=np.max([v[:] for v in vs],0); c=(lo+hi)/2 if center is None else np.array(center); s=scale*2/max(hi-lo); g={}
    for me,mt in meshes:
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT')
        for v in me.vertices:
            n=v.normal; q=n.to_track_quat('Z','Y'); occ=0
            for h in H:
                hit=tree.ray_cast(v.co+n*.006,q@h,.9)
                if hit[0] is not None: occ+=1-min(1,hit[3]/.9)*.8
            k=max(.0,1-occ/K*1.05)**1.25; a.data[v.index].color=(k,k,k,1)
        me.transform(M.Scale(s,4)@M.Translation(-V(c))); ob=bpy.data.objects.new(name+'_'+mt,me); bpy.context.scene.collection.objects.link(ob); g.setdefault(mt,[]).append(ob)
    root=bpy.data.objects.new(name,None); bpy.context.scene.collection.objects.link(root); tot=0
    for mt,obs in g.items():
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active=obs[0]
        if len(obs)>1: bpy.ops.object.join()
        o=bpy.context.view_layer.objects.active; o.name=name+'_'+mt; o.parent=root; tot+=len(o.data.polygons)
    for ob in list(PARTS): bpy.data.objects.remove(ob)
    PARTS.clear(); print(name,'tris',tot,flush=True)
def export(path):
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_yup=True,export_apply=False,export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_texcoords=False,export_animations=False,export_materials='EXPORT')
