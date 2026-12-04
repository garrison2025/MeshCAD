"""Create audit-only pinned source archives, not a GPL/LGPL distribution approval."""
import hashlib,json,os,pathlib,subprocess,tarfile,tempfile,shutil
ROOT=pathlib.Path.cwd()
OUT=ROOT/"test-artifacts/engine-source"
OUT.mkdir(parents=True,exist_ok=True)
def git(*args,cwd=None):
    return subprocess.check_output(["git",*args],cwd=cwd,text=True).strip()
def checkout(repo,commit,dest):
    dest.mkdir(parents=True,exist_ok=True)
    git("init","-q",cwd=dest)
    git("fetch","--depth","1",repo,commit,cwd=dest)
    git("checkout","--detach","-q","FETCH_HEAD",cwd=dest)
    assert git("rev-parse","HEAD",cwd=dest)==commit
def check_link(root,path,sha):
    row=git("ls-tree","HEAD",path,cwd=root)
    assert row.split()[0:3]==["160000","commit",sha],row
def checksum(path):
    h=hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda:f.read(1048576),b""):h.update(chunk)
    return h.hexdigest()
def pack(root,name):
    p=OUT/(name+".tar.gz")
    with tarfile.open(p,"w:gz",compresslevel=6) as t:
        def filt(info):
            if ".git" in pathlib.PurePosixPath(info.name).parts:return None
            info.uid=info.gid=0;info.uname=info.gname="";info.mtime=0
            return info
        t.add(root,arcname=name,filter=filt)
    return {"filename":p.name,"bytes":p.stat().st_size,"sha256":checksum(p)}
o=json.loads((ROOT/"data/occt-source-evidence.json").read_text())
s=json.loads((ROOT/"data/scad-source-evidence.json").read_text())
with tempfile.TemporaryDirectory() as tmp:
    tmp=pathlib.Path(tmp)
    oc=tmp/"occt-source";checkout("https://github.com/kovacsv/occt-import-js.git",o["wrapperCommit"],oc)
    check_link(oc,"occt",o["kernelCommit"])
    checkout("https://github.com/Open-Cascade-SAS/OCCT.git",o["kernelCommit"],oc/"occt")
    assert '7.6.1' in (oc/"occt/src/Standard/Standard_Version.hxx").read_text()
    for name in ["LICENSE_LGPL_21.txt","OCCT_LGPL_EXCEPTION.txt"]:
        assert (oc/"occt"/name).is_file()
    shutil.copy(ROOT/".github/workflows/occt-source-rebuild.yml",oc/"MeshCAD-source-rebuild.yml")
    (oc/"MeshCAD-source-evidence.json").write_text(json.dumps(o,indent=2))
    oc_pack=pack(oc,"occt-pinned-source")
    sc=tmp/"openscad-source";checkout("https://github.com/openscad/openscad.git",s["resolvedSourceCommit"],sc)
    for sub in s["gitSubmodules"]:
        check_link(sc,sub["path"],sub["commit"])
        checkout(sub["repo"],sub["commit"],sc/sub["path"])
    assert (sc/"COPYING").is_file()
    (sc/"MeshCAD-source-evidence.json").write_text(json.dumps(s,indent=2))
    sc_pack=pack(sc,"openscad-pinned-source")
    result={"occt":oc_pack,"openscad":sc_pack,"distributionApproved":False,"completeCorrespondingSourceVerified":False,"limitations":["OCCT pinned wrapper and kernel, upstream version and LGPL text verified; additional native dependency review and public distribution mechanism unresolved.","OpenSCAD main source and six direct gitlinks verified; external dependencies, recursive gitlinks and exact binary build recipe unresolved.","Audit artifact retention is temporary and is not a public source offer."]}
    (OUT/"manifest.json").write_text(json.dumps(result,indent=2))
    print(json.dumps(result,indent=2))
