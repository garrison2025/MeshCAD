"""Independent standard-library readback of actual UI OBJ/3MF downloads."""
import json, pathlib, zipfile, xml.etree.ElementTree as ET, collections, math
base=pathlib.Path("test-artifacts/auxiliary")
rows=json.loads((base/"manifest.json").read_text())
def read_obj(path):
    vertices=[]; faces=[]
    for line in path.read_text().splitlines():
        fields=line.split()
        if not fields: continue
        if fields[0]=="v": vertices.append(tuple(map(float,fields[1:4])))
        if fields[0]=="f": faces.append(tuple(int(v.split("/")[0])-1 for v in fields[1:]))
    return vertices,faces
def read_3mf(path):
    n={"m":"http://schemas.microsoft.com/3dmanufacturing/core/2015/02"}
    with zipfile.ZipFile(path) as z:
        assert z.testzip() is None
        r=ET.fromstring(z.read("3D/3dmodel.model"))
        assert r.attrib["unit"]=="millimeter"
        objs=r.findall("m:resources/m:object",n); assert len(objs)==1
        assert r.find("m:build/m:item",n).attrib["objectid"]==objs[0].attrib["id"]
        v=[tuple(float(x.attrib[k]) for k in ("x","y","z")) for x in objs[0].findall("m:mesh/m:vertices/m:vertex",n)]
        f=[tuple(int(x.attrib[k]) for k in ("v1","v2","v3")) for x in objs[0].findall("m:mesh/m:triangles/m:triangle",n)]
        return v,f
for row in rows:
    path=base/row["file"]
    v,f=(read_obj if path.suffix==".obj" else read_3mf)(path)
    assert len(f)==row["triangles"] and all(len(t)==3 and all(0<=i<len(v) for i in t) for t in f)
    edges=collections.Counter(tuple(sorted((a,b))) for t in f for a,b in zip(t,t[1:]+t[:1]))
    assert all(n==2 for n in edges.values()),row["file"]
    dims=[max(p[i] for p in v)-min(p[i] for p in v) for i in range(3)]
    assert max(abs(a-b) for a,b in zip(dims,row["dimensions"]))<.001,(row["file"],dims)
    volume=0
    for x,y,z in f:
        a,b,c=v[x],v[y],v[z]
        volume+=sum(a[i]*(b[(i+1)%3]*c[(i+2)%3]-b[(i+2)%3]*c[(i+1)%3]) for i in range(3))/6
    assert volume>0 and abs(volume-row["volume"])<=max(.001,row["volume"]*1e-5)
    print("Independent auxiliary readback PASS",row["file"],len(f),dims,volume)
assert len(rows)==6

import ezdxf
for ext in ("png","jpg"):
    doc=ezdxf.readfile(base/("home-"+ext+".dxf"))
    assert doc.units==4 and not doc.audit().errors
    paths=list(doc.modelspace().query("LWPOLYLINE"))
    assert paths and all(p.closed for p in paths)
    pts=[v for p in paths for v in p.get_points("xy")]
    assert abs(max(v[0] for v in pts)-min(v[0] for v in pts)-75)<.001
    print("Independent homepage image DXF PASS",ext,len(paths),"closed polylines, width 75mm")
