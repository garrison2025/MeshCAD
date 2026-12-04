"""Independent stdlib parser for four actual homepage outputs."""
import json, struct, pathlib, collections
base=pathlib.Path("test-artifacts/home-converters")
rows=json.loads((base/"manifest.json").read_text())
assert len(rows)==4
for r in rows:
    p=base/r["name"]; b=p.read_bytes()
    if r["target"]=="stl":
        n=struct.unpack_from("<I",b,80)[0]; assert n==12 and len(b)==84+50*n
        triangles=[tuple(tuple(round(x,5) for x in struct.unpack_from("<3f",b,84+i*50+12+j*12)) for j in range(3)) for i in range(n)]
    else:
        v=[]; f=[]
        for line in b.decode().splitlines():
            a=line.split()
            if not a: continue
            if a[0]=="v":v.append(tuple(round(float(x),5) for x in a[1:4]))
            if a[0]=="f":f.append([int(x.split("/")[0])-1 for x in a[1:]])
        triangles=[tuple(v[j] for j in t) for t in f]
    assert len(triangles)==12
    points=[p for t in triangles for p in t]; dims=[max(p[i] for p in points)-min(p[i] for p in points) for i in range(3)]
    assert all(abs(x-20)<.001 for x in dims)
    edges=collections.Counter(tuple(sorted((a,b))) for t in triangles for a,b in zip(t,t[1:]+t[:1])); assert all(n==2 for n in edges.values())
    vol=sum(sum(a[i]*(b[(i+1)%3]*c[(i+2)%3]-b[(i+2)%3]*c[(i+1)%3]) for i in range(3))/6 for a,b,c in triangles)
    assert abs(vol-8000)<.01
    print("Independent homepage converter PASS",r["name"],dims,vol)
