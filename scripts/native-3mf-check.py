"""Independent lib3mf reader: actual browser downloads, not only XML inspection."""
from pathlib import Path
import json
import lib3mf
from lib3mf import get_wrapper
wrapper = get_wrapper()
version = wrapper.GetLibraryVersion()
assert tuple(version) == (2, 5, 0), version
out = Path("test-artifacts/3mf-native")
rows = []
for file, faces, dims, expected_volume, colors in [
    (Path("dist/samples/original.3mf"),12,[20,20,20],8000,0),
    (out/"components.3mf",24,[70,20,20],16000,2),
    (out/"preserved.3mf",24,[70,20,20],16000,2),
]:
    model = wrapper.CreateModel()
    reader = model.QueryReader("3mf")
    reader.SetStrictModeActive(True)
    reader.ReadFromFile(str(file))
    it = model.GetMeshObjects()
    assert it.MoveNext(), file
    mesh = it.GetCurrentMeshObject()
    assert mesh.GetTriangleCount() == faces and not it.MoveNext(), file
    points = [tuple(mesh.GetVertex(i).Coordinates) for i in range(mesh.GetVertexCount())]
    triangles = [tuple(mesh.GetTriangle(i).Indices) for i in range(faces)]
    actual = [max(p[i] for p in points)-min(p[i] for p in points) for i in range(3)]
    assert all(abs(a-b)<0.001 for a,b in zip(actual,dims)), (file,actual)
    from collections import Counter
    edge_counts=Counter(tuple(sorted((a,b))) for t in triangles for a,b in zip(t,t[1:]+t[:1]))
    assert all(v==2 for v in edge_counts.values()), file
    volume=0.0
    for t in triangles:
        a,b,c=[points[i] for i in t]
        volume+=sum(a[i]*(b[(i+1)%3]*c[(i+2)%3]-b[(i+2)%3]*c[(i+1)%3]) for i in range(3))/6
    assert abs(volume-expected_volume)<0.01,(file,volume)
    mats=model.GetBaseMaterialGroups()
    if colors:
        assert mats.MoveNext(), file
        group=mats.GetCurrentBaseMaterialGroup()
        assert group.GetCount()==colors and not mats.MoveNext(),file
        assignments=[mesh.GetTriangleProperties(i) for i in range(faces)]
        ids=[tuple(p.PropertyIDs) for p in assignments]
        assert all(len(set(x))==1 for x in ids),file
        assert len(set(ids))==colors,file
        assert sorted(Counter(ids).values())==[12,12],file
    else:
        assert not mats.MoveNext(),file
    build=model.GetBuildItems()
    assert build.MoveNext() and not build.MoveNext(),file
    rows.append(dict(file=str(file),triangles=faces,dimensions=actual,volume=volume,displayColorGroups=colors,strictReader=True))
    print("Independent lib3mf PASS",rows[-1])
(out/"native-3mf-evidence.json").write_text(json.dumps({"lib3mfVersion":list(version),"cases":rows},indent=2))
