"""Pair a newly rebuilt OCCT engine with exact source and actual readback evidence."""
import pathlib, json, hashlib, os, re, tarfile
p=pathlib.Path("test-artifacts/occt-pair")
def sha(f):
    h=hashlib.sha256()
    with f.open("rb") as s:
        for chunk in iter(lambda:s.read(1048576), b""):h.update(chunk)
    return h.hexdigest()
result=json.loads((p/"replacement-evidence.json").read_text())
assert result["adapterUnchanged"] and result["sourceRebuildCandidate"] and len(result["cases"])==2
for name in ("occt-import-js.js","occt-import-js.wasm"):
    assert sha(p/name)==result["digests"][name]["sha256"]
with tarfile.open(p/"occt-source.tar.gz","r:gz") as t:
    names=set(t.getnames())
    for name in ("./LICENSE.md","./occt/LICENSE_LGPL_21.txt","./occt/OCCT_LGPL_EXCEPTION.txt","./CMakeLists.txt","./MeshCAD-build-recipe.yml"):assert name in names,name
    assert all(".git" not in pathlib.PurePosixPath(n).parts for n in names)
commands=(p/"build-commands.txt").read_text()
assert "occt-import-js.wasm" in commands or "occt-import-js.js" in commands
assert "OCCT_NO_PLUGINS" in commands
manifest={"schema":1,"commit":os.environ["GITHUB_SHA"],"run":os.environ["GITHUB_RUN_ID"],"sourceAndBinaryPaired":True,"distributionApproved":False,"publicSourceAvailabilityVerified":False,"runtimeAndTransitiveLicenseReview":"pending","files":{f.name:{"bytes":f.stat().st_size,"sha256":sha(f)} for f in p.iterdir() if f.is_file()}}
(p/"manifest.json").write_text(json.dumps(manifest,indent=2))
print("Actual replacement engine digest matches paired archive manifest; draft publication only.")
