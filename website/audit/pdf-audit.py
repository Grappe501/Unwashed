"""Check all seven generated PDFs, preserving a rendered visual review artifact."""
import hashlib,json,re,subprocess,os
from pathlib import Path
out=Path("dist/downloads")
audit=Path("audit-output/publications")
audit.mkdir(parents=True,exist_ok=True)
manifest=json.loads((out/"publication-manifest.json").read_text())
data=json.loads(Path("website/public-resources.json").read_text())
assert manifest["edition"]=="1.2"
assert len(manifest["documents"])==7
assert len({r["file"] for r in manifest["documents"]})==7
def norm(s):
    return re.sub(r"\s+"," ",s).strip()
records=[]
for r in manifest["documents"]:
    f=out/r["file"]
    assert hashlib.sha256(f.read_bytes()).hexdigest()==r["sha256"]
    info=subprocess.check_output(["pdfinfo",str(f)],text=True)
    pages=int(re.search(r"^Pages:\s+(\d+)",info,re.M).group(1))
    assert pages>0
    assert "612 x 792 pts" in info
    content=subprocess.check_output(["pdftotext",str(f),"-"],text=True)
    text=norm(content)
    assert "Discussion draft" in text or "Discussion draft" in r["title"]
    assert "Review outstanding" in text
    if r["file"].startswith("research-paper-"):
        pid=r["file"][len("research-paper-"):-4]
        papers=[p for p in data["papers"] if p["id"]==pid]
    elif r["file"]=="legislative-research-packet.pdf":papers=data["papers"]
    else:papers=[]
    for paper in papers:
        assert norm(paper["title"]) in text, paper["title"]
        for title,body,refs in paper["sections"]:
            assert norm(title) in text, (r["file"],title)
            # Every paragraph start must survive pagination and text extraction.
            for part in re.split(r"\n\n+",body):
                if part.strip():assert norm(part)[:65] in text,(r["file"],title,norm(part)[:65])
        assert "Source register" in text
    if r["file"]=="public-fact-sheet.pdf":
        for title in ["Current law and the proposal","Arkansas small-flock farms","Egg quality is not egg safety","National regulatory research"]:
            assert title in text,title
    page_text=[p for p in content.split("\f") if p.strip()]
    assert len(page_text)==pages,(f.name,len(page_text),pages)
    body_counts=[]
    for page_content in page_text:
        body="\n".join(line for line in page_content.splitlines() if not line.startswith(("ARKANSAS UNWASHED EGGS","Research edition","Page ")))
        body_counts.append(len(body.split()))
    sparse=[i for i,n in enumerate(body_counts,1) if n<65]
    if papers:
        assert "RESEARCH AT A GLANCE" in text
        assert text.count("Source register")>=len(papers)
        assert text.count("SECTION 01 / 09")>=len(papers)
    (audit/(f.stem+".txt")).write_text(content)
    subprocess.run(["pdftoppm","-png","-r","100",str(f),str(audit/f.stem)],check=True)
    records.append({"file":f.name,"pages":pages,"bytes":f.stat().st_size,"sha256":r["sha256"],"pageWordCounts":body_counts,"sparsePagesForVisualReview":sparse})
(audit/"report.json").write_text(json.dumps({"commit":os.environ.get("GITHUB_SHA","local"),"documents":records},indent=2)+"\n")
print(json.dumps(records,indent=2))
