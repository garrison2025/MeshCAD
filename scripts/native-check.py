"""Independent native OCCT solid validity and DXF parser acceptance. Test-only."""
import json, math, pathlib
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
