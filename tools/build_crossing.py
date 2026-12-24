"""blender --background --factory-startup --python tools/build_crossing.py"""
import bpy, math, random, pathlib
from mathutils import Vector
rng=random.Random(74)
folder=pathlib.Path(__file__).resolve().parents[1]/'assets/crossing'
folder.mkdir(parents=True,exist_ok=True)
b=bpy.ops
b.object.select_all(action='SELECT')
b.object.delete()
mats={}
for key,color in dict(stone='95877b',dark='594f53',pale='c3aa8a',moss='6d7939',lichen='929748',deep='3e4449',gold='d99845',teal='479293',light='ede0aa',wood='885635',rim='49343a',red='b45334').items():
 m=bpy.data.materials.new(key)
 m.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(color))+(1,)
 m.roughness=.84
 mats[key]=m
def piece(loc,size,col,kind='box',bev=.035,rot=0):
 if kind=='box': b.mesh.primitive_cube_add(size=1)
 elif kind=='rock': b.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.5)
 else:b.mesh.primitive_cylinder_add(vertices=16,radius=.5,depth=1)
 o=bpy.context.object
 o.location=loc
 o.scale=size
 b.object.transform_apply(location=False,rotation=False,scale=True)
 o.rotation_euler[1]=rot
 o.data.materials.append(mats[col])
 if bev and kind!='rock':
  mod=o.modifiers.new('cut','BEVEL')
  mod.width=bev
  mod.segments=1
  b.object.modifier_apply(modifier=mod.name)
 return o
def save(name):
 b.object.select_all(action='SELECT')
 b.object.transform_apply(location=False,rotation=True,scale=False)
 b.object.join()
 bpy.context.scene.cursor.location=(0,0,0)
 b.object.origin_set(type='ORIGIN_CURSOR')
 bpy.context.object.name=name
 b.export_scene.gltf(filepath=str(folder/(name+'.glb')),export_format='GLB',export_yup=True,export_cameras=False)
 b.object.delete()
def lotus(cx,y,z,r):
 for i in range(-2,3):
  a=i*.57
  piece((cx+math.sin(a)*r*.47,y,z+math.cos(a)*r*.47),(r*.34,.065,r*.98),'pale' if abs(i)==1 else 'gold','rock',rot=a)
 piece((cx,y-.02,z),(.25*r,.09,.29*r),'teal','rock')
# 8 m clear span. World Y up after export.
for s in [-1,1]:
 for i in range(13):
  a=(i-6)*.228
  piece((3.75*math.sin(a),s*1.03,-3.95+3.55*math.cos(a)),(.86,.51,.65),rng.choice(['stone','dark','stone']),bev=.045,rot=a)
 for i in range(8):
  x=i-3.5
  depth=3.86-3.52*math.sqrt(max(0,1-(x/3.85)**2))
  piece((x,s*1.03,-depth/2-.22),(.995,.44,depth),'dark')
  piece((x,s*1.16,.145),(.987,.28,.31),'stone')
  piece((x,s*1.16,.325),(.997,.34,.095),'pale')
  for j in range(rng.randrange(2,6)):
   h=rng.uniform(.13,.89)
   piece((x+rng.uniform(-.44,.44),s*1.33,.36-h/2),(.17,.16,h),rng.choice(['moss','lichen']),'rock',rot=.18)
 for x in [-3.7,3.7]:
  for z,w,h in [(.38,.46,.76),(.79,.55,.13),(.9,.43,.12)]:
   piece((x,s*1.16,z),(w,w,h),'pale' if z==.79 else 'stone')
  lotus(x,s*1.397,.34,.25)
piece((0,0,-.26),(8,2.48,.26),'dark')
for i in range(10):
 for j in range(4):
  piece((i*.8-3.6,j*.625-.9375,-.093),(.799,.624,.186),rng.choice(['pale','stone','pale']),bev=.018)
save('bridge')
for s in [-1,1]:
 for i in range(5):
  piece((s*1.52,0,.32+i*.64),(.64,.9,.64),'stone' if i%2 else 'dark')
 for i in [0,1,4,5]:
  piece((s*1.52,0,.09+i*.6),(.79,1,.18),'pale')
 for k in range(3):
  piece((s*(2.26+k*.46),.42,.55),(1.55,1.6,4.6-k),rng.choice(['dark','deep']),'rock',rot=-s*.12)
for z,w,h in [(3.36,3.85,.32),(3.8,4,.56),(4.15,4.4,.16)]:
 piece((0,0,z),(w,1.04,h),'pale' if h<.2 else 'stone')
lotus(0,-.55,3.52,.63)
for x in [-1.8,-1.35,1.37,1.73,1.9]:
 piece((x,-.51,4.11),(.45,.37,rng.uniform(.55,1.34)),'moss','rock')
save('lotus-portal')
for i in range(8):
 piece((rng.uniform(-.8,.8),rng.uniform(-.42,.42),.05),(rng.uniform(.45,1.1),.66,rng.uniform(.27,.8)),rng.choice(['dark','deep','stone']),'rock',rot=.31)
save('riverbed')
piece((0,0,.48),(.61,.42,1.15),'stone',bev=.085)
for i in range(-1,2):piece((0,-.215,.64+i*.145),(.37,.027,.049),'deep',bev=.005,rot=-.39)
save('three-cuts')
for z,d,h,c in [(.012,.126,.024,'gold'),(.026,.111,.005,'rim'),(.03,.096,.004,'light'),(.035,.012,.009,'gold')]:
 piece((0,0,z),(d,d,h),c,'disc',.001)
for i in [-1,1]:piece((0,i*.021,.034),(.014,.045,.004),'red' if i>0 else 'teal','rock')
save('compass')
for i in range(4):
 piece((0,.04,.1+i*.2),(1.2,.123,.195),'wood',bev=.012)
for x in [-.4,.4]:
 piece((x,-.04,.43),(.105,.075,.86),'rim',bev=.012)
 for z in [.1,.7]:piece((x,-.085,z),(.07,.036,.07),'gold','rock')
save('sluice')
