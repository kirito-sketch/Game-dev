"""Run with python3 tools/check_assets.py from any directory."""
import pathlib, json, struct
folder=pathlib.Path(__file__).resolve().parents[1]/'assets/crossing'
d=json.loads((folder/'layout.json').read_text())
img=(folder/d['atlas']).read_bytes()
assert img[:4]==b'RIFF' and img[8:16]==b'WEBPVP8X' and img[20]&16
w,h=[int.from_bytes(img[p:p+3],'little')+1 for p in [24,27]]
assert d['size']==[w,h] and len(d['sprites'])==9
boxes=[]
for x,y,a,b,u,v,s in d['sprites'].values():
 assert 0<=x<x+a<=w and 0<=y<y+b<=h and 0<u<=1 and 0<v<=1 and s>0
 assert all(x+a<=l or y+b<=t or x>=r or y>=e for l,t,r,e in boxes)
 boxes.append((x,y,x+a,y+b))
print(len(boxes),'atlas regions,',len(img),'bytes')
for name in d['models']:
 raw=(folder/(name+'.glb')).read_bytes()
 magic,version,size,n,kind=struct.unpack_from('<4sIII4s',raw)
 assert (magic,version,size,kind)==(b'glTF',2,len(raw),b'JSON')
 g=json.loads(raw[20:20+n])
 assert len(g['buffers'])==1 and 'uri' not in g['buffers'][0]
 assert all(v.get('byteOffset',0)+v['byteLength']<=g['buffers'][0]['byteLength'] for v in g['bufferViews'])
 parts=[p for m in g['meshes'] for p in m['primitives']]
 tris=sum(g['accessors'][p['indices']]['count']//3 for p in parts)
 assert tris and all('POSITION' in p['attributes'] and p.get('mode',4)==4 for p in parts)
 print(name,tris,'triangles,',len(parts),'primitives,',size,'bytes')
