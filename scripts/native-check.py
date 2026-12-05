"""Independent native OCCT solid validity and DXF parser acceptance. Test-only."""
import json, math, pathlib, hashlib
from OCP.TopoDS import TopoDS
from OCP.STEPControl import STEPControl_Reader
from OCP.IFSelect import IFSelect_RetDone
from OCP.BRepCheck import BRepCheck_Analyzer
from OCP.TopExp import TopExp_Explorer
from OCP.TopAbs import TopAbs_SOLID, TopAbs_FACE, TopAbs_SHELL
from OCP.BRepGProp import BRepGProp
from OCP.GProp import GProp_GProps
from OCP.BRepBndLib import BRepBndLib
from OCP.Bnd import Bnd_Box
import ezdxf
base=pathlib.Path("test-artifacts/native")
rows=json.loads((base/"manifest.json").read_text())
def count(shape, kind):
    explorer=TopExp_Explorer(shape,kind)
    n=0
    while explorer.More():
        n+=1
        explorer.Next()
    return n
results=[]
for row in rows:
    reader=STEPControl_Reader()
    assert reader.ReadFile(str(base/row["file"]))==IFSelect_RetDone,row["file"]
    assert reader.TransferRoots()>0,row["file"]
    shape=reader.OneShape()
    assert not shape.IsNull(),row["file"]
    assert BRepCheck_Analyzer(shape,True).IsValid(),row["file"]+" invalid B-rep"
    solids,shells,faces=(count(shape,k) for k in (TopAbs_SOLID,TopAbs_SHELL,TopAbs_FACE))
    assert solids==row.get("solids",1) and shells==row.get("shells",solids) and faces==row["faces"],(row["file"],solids,shells,faces)
    props=GProp_GProps()
    BRepGProp.VolumeProperties_s(shape,props)
    volume=props.Mass()
    BRepGProp.SurfaceProperties_s(shape,props:=GProp_GProps())
    area=props.Mass()
    box=Bnd_Box()
    BRepBndLib.AddOptimal_s(shape,box,False,False)
    bb=box.Get()
    dim=[bb[i+3]-bb[i] for i in range(3)]
    target=row["expected"]
    assert volume>0 and abs(volume-target["volume"])<=max(1e-5,target["volume"]*1e-5),(row["file"],volume,target["volume"])
    assert abs(area-target["area"])<=max(1e-5,target["area"]*1e-5),(row["file"],area,target["area"])
    assert max(abs(x-y) for x,y in zip(dim,target["dimensions"]))<.001,(row["file"],dim,target["dimensions"])
    results.append(dict(file=row["file"],valid=True,solids=solids,shells=shells,faces=faces,dimensions=dim,area=area,volume=volume))
    print("Native BRepCheck PASS",row["file"],"faces",faces,"volume",round(volume,6))
doc=ezdxf.readfile(base/"outline.dxf")
assert doc.units==4
polys=list(doc.modelspace().query("LWPOLYLINE"))
assert len(polys)==3 and [bool(p.closed) for p in polys]==[True,True,False]
assert list(polys[0].get_points("xy"))==[(0,0),(40,0),(40,30),(0,30)]
audit=doc.audit()
assert not audit.errors
(base/"native-results.json").write_text(json.dumps({"step":results,"dxf":{"valid":True,"polylines":3,"unit":"mm"}},indent=2))
print("Independent native CAD and DXF checks passed:",len(results),"STEP solids, 1 DXF.")

# Read the exact files downloaded by the real browser, not regenerated fixtures.
# Analytic expected material volumes and absolute bounds are independent of
# the JavaScript exporter and its reported readback statistics.
browser_base=pathlib.Path("test-artifacts/step-safety")
browser_cases=[
    ("separate-solids.step",2,2,[8000,8000],(0,0,0,60,20,20),4800),
    ("cavity.step",1,2,[7000],(0,0,0,20,20,20),3000),
    ("tetra-cavity.step",1,2,[4000/3-8],(0,0,0,20,20,20),600+200*math.sqrt(3)+24),
    ("nested-island.step",2,4,[448,3904],(0,0,0,20,20,20),4416),
    ("nonconvex-cavity.step",1,2,[13936],(0,0,0,30,30,20),3896),
]
browser_results=[]
for file,solids_expected,shells_expected,volumes_expected,bounds_expected,area_expected in browser_cases:
    path=browser_base/file
    assert path.is_file() and path.stat().st_size>0,file+" browser download missing"
    reader=STEPControl_Reader()
    assert reader.ReadFile(str(path))==IFSelect_RetDone,file
    assert reader.TransferRoots()>0,file
    shape=reader.OneShape()
    assert not shape.IsNull() and BRepCheck_Analyzer(shape,True).IsValid(),file+" invalid browser B-rep"
    solids=count(shape,TopAbs_SOLID)
    shells=count(shape,TopAbs_SHELL)
    assert (solids,shells)==(solids_expected,shells_expected),(file,solids,shells)
    explorer=TopExp_Explorer(shape,TopAbs_SOLID)
    volumes=[]
    while explorer.More():
        props=GProp_GProps()
        BRepGProp.VolumeProperties_s(TopoDS.Solid_s(explorer.Current()),props)
        volumes.append(props.Mass())
        explorer.Next()
    volumes.sort()
    assert len(volumes)==len(volumes_expected) and all(v>0 and abs(v-e)<=max(1e-5,e*1e-5) for v,e in zip(volumes,volumes_expected)),(file,volumes,volumes_expected)
    box=Bnd_Box()
    BRepBndLib.AddOptimal_s(shape,box,False,False)
    bounds=box.Get()
    assert max(abs(a-b) for a,b in zip(bounds,bounds_expected))<.001,(file,bounds,bounds_expected)
    props=GProp_GProps()
    BRepGProp.SurfaceProperties_s(shape,props)
    area=props.Mass()
    assert abs(area-area_expected)<=max(1e-5,area_expected*1e-5),(file,area,area_expected)
    browser_results.append(dict(file=file,sha256=hashlib.sha256(path.read_bytes()).hexdigest(),bytes=path.stat().st_size,valid=True,solids=solids,shells=shells,solidVolumes=volumes,bounds=bounds,area=area))
    print("Independent browser STEP PASS",file,"solids",solids,"shells",shells,"volumes",volumes)
(browser_base/"independent-native-results.json").write_text(json.dumps({"scope":"exact browser downloads; independent native OCCT", "step":browser_results},indent=2))


# Independently check the exact browser download and the public paired example.
# Polygonal annulus formulas use the original specified radii and height,
# not the exporter, tessellation readback, or JavaScript statistics.
n=64
angles=[2*math.pi*i/n for i in range(n)]
outer=[((20+2*math.cos(8*a))*math.cos(a),(20+2*math.cos(8*a))*math.sin(a)) for a in angles]
inner=[(8*math.cos(a),8*math.sin(a)) for a in angles]
def polygon_area(points):
    return abs(sum(x*y2-y*x2 for (x,y),(x2,y2) in zip(points,points[1:]+points[:1])))/2
def polygon_perimeter(points):
    return sum(math.dist(p,q) for p,q in zip(points,points[1:]+points[:1]))
height=8
cross_section=polygon_area(outer)-polygon_area(inner)
expected_volume=height*cross_section
expected_area=2*cross_section+height*(polygon_perimeter(outer)+polygon_perimeter(inner))
expected_bounds=(min(x for x,y in outer),min(y for x,y in outer),0,max(x for x,y in outer),max(y for x,y in outer),height)
precision_results=[]
for path in [pathlib.Path("test-artifacts/precision-flange/converted.step"),pathlib.Path("dist/samples/precision-flange.step")]:
    assert path.is_file() and path.stat().st_size>0,str(path)
    reader=STEPControl_Reader()
    assert reader.ReadFile(str(path))==IFSelect_RetDone,str(path)
    assert reader.TransferRoots()>0,str(path)
    shape=reader.OneShape()
    assert not shape.IsNull() and BRepCheck_Analyzer(shape,True).IsValid(),str(path)+" invalid B-rep"
    assert count(shape,TopAbs_SOLID)==1 and count(shape,TopAbs_SHELL)==1,str(path)
    props=GProp_GProps()
    BRepGProp.VolumeProperties_s(shape,props)
    volume=props.Mass()
    props=GProp_GProps()
    BRepGProp.SurfaceProperties_s(shape,props)
    area=props.Mass()
    box=Bnd_Box()
    BRepBndLib.AddOptimal_s(shape,box,False,False)
    bounds=box.Get()
    assert abs(volume-expected_volume)<=expected_volume*1e-5,(str(path),volume,expected_volume)
    assert abs(area-expected_area)<=expected_area*1e-5,(str(path),area,expected_area)
    assert max(abs(x-y) for x,y in zip(bounds,expected_bounds))<.001,(str(path),bounds,expected_bounds)
    precision_results.append(dict(file=str(path),sha256=hashlib.sha256(path.read_bytes()).hexdigest(),valid=True,volume=volume,area=area,bounds=bounds))
    print("Independent precision flange PASS",str(path),"volume",volume,"area",area)
pathlib.Path("test-artifacts/precision-flange/independent-native-results.json").write_text(json.dumps({"scope":"Exact browser download and published faceted example; not unrestricted analytic CAD recovery","expected":{"volume":expected_volume,"area":expected_area,"bounds":expected_bounds},"results":precision_results},indent=2))
