"""Check all seven generated PDFs, preserving a rendered visual review artifact."""
import hashlib,json,re,subprocess,os,unicodedata
from pypdf import PdfReader
from pathlib import Path
out=Path("dist/downloads")
audit=Path("audit-output/publications")
audit.mkdir(parents=True,exist_ok=True)
manifest=json.loads((out/"publication-manifest.json").read_text())
data=json.loads(Path("website/public-resources.json").read_text())
assert manifest["edition"]=="1.6"
assert manifest["asOf"]==data["asOf"]
assert manifest["documentLanguage"]=="en-US"
assert re.fullmatch(r"\d{4}-\d{2}-\d{2}",data["asOf"])
assert len(manifest["documents"])==7
assert len({r["file"] for r in manifest["documents"]})==7
def norm(s):
    return re.sub(r"\s+"," ",s).strip()
# Full paragraph comparison ignores wrapping and punctuation; not a typography audit.
def body_key(s):
    return "".join(c.casefold() for c in unicodedata.normalize("NFKC",s) if c.isalnum())
def strip_furniture(s):
    return "\n".join(line for line in s.splitlines() if not line.startswith(("ARKANSAS UNWASHED EGGS","Research edition","Page ")))
records=[]
for r in manifest["documents"]:
    f=out/r["file"]
    assert f.stat().st_size==r["bytes"],(f.name,"Manifest length mismatch")
    assert hashlib.sha256(f.read_bytes()).hexdigest()==r["sha256"]
    info=subprocess.check_output(["pdfinfo",str(f)],text=True)
    pages=int(re.search(r"^Pages:\s+(\d+)",info,re.M).group(1))
    assert pages>0
    assert "612 x 792 pts" in info
    content=subprocess.check_output(["pdftotext",str(f),"-"],text=True)
    text=norm(content)
    assert "Discussion draft" in text or "Discussion draft" in r["title"]
    assert "Review outstanding" in text
    assert "Research snapshot "+data["asOf"] in text,(f.name,"Compilation date not visible")
    if r["file"]=="legislative-research-packet.pdf":
        assert text.count("Research snapshot "+data["asOf"])>=len(data["papers"])+1,(f.name,"Cover/paper snapshot mismatch")
    if r["file"].startswith("research-paper-"):
        pid=r["file"][len("research-paper-"):-4]
        papers=[p for p in data["papers"] if p["id"]==pid]
    elif r["file"]=="legislative-research-packet.pdf":papers=data["papers"]
    else:papers=[]
    reader=PdfReader(f)
    root=reader.trailer['/Root']
    # Structural observations only, not PDF/UA or screen-reader conformance.
    mark_info=root.get('/MarkInfo')
    marked=bool(mark_info and mark_info.get_object().get('/Marked',False))
    accessibility={'hasStructureTree':'/StructTreeRoot' in root,'marked':marked,'documentLanguage':str(root.get('/Lang','')) or None,'hasExtractableText':bool(text),'certifiedAccessible':False}
    assert accessibility['documentLanguage']==manifest['documentLanguage'],(f.name,'PDF language missing or incorrect')
    assert reader.metadata and reader.metadata.title==r['title'],(f.name,'Document title missing or incorrect')
    assert data['asOf'] in (reader.metadata.keywords or ''),(f.name,'Metadata snapshot mismatch')
    outlines=[x for x in reader.outline if not isinstance(x,list)]
    page_ids={pg.indirect_reference.idnum:i for i,pg in enumerate(reader.pages)}
    urls=set()
    links=0
    first_destinations=[]
    for i,pg in enumerate(reader.pages):
        for ar in pg.get("/Annots",[]):
            ann=ar.get_object()
            if ann.get("/Subtype")!="/Link":continue
            links+=1
            action=ann.get("/A",{})
            if action.get("/S")=="/URI":urls.add(str(action.get("/URI")))
            dest=ann.get("/Dest")
            if i==0 and dest:first_destinations.append(page_ids[dest[0].idnum])
    full_body=body_key(strip_furniture(content))
    expected_urls={url for paper in papers for _,url in paper["sources"]}
    assert expected_urls<=urls,(f.name,"Missing citation links",expected_urls-urls)
    assert [str(x.title) for x in outlines]==[paper["title"] for paper in papers],(f.name,"Paper bookmark titles")
    top_pages=[reader.get_destination_page_number(x) for x in outlines]
    assert all(0<=i<pages for i in top_pages)
    assert top_pages==sorted(set(top_pages)),(f.name,"Paper bookmark page order")
    if r["file"]=="legislative-research-packet.pdf":
        assert first_destinations==top_pages,(f.name,"Contents targets do not match paper bookmarks")
    for j,paper in enumerate(papers):
        assert norm(paper["title"]) in text,paper["title"]
        children=reader.outline[j*2+1]
        assert isinstance(children,list)
        assert [str(x.title) for x in children]==[s[0] for s in paper["sections"]]+["Source register"],(f.name,"Section bookmarks")
        assert all(0<=reader.get_destination_page_number(x)<pages for x in children)
        for title,body,refs in paper["sections"]:
            assert norm(title) in text, (r["file"],title)
            # Every complete paragraph must survive extraction, ignoring punctuation and wrapping.
            for part in re.split(r"\n\n+",body):
                if part.strip():assert body_key(part) in full_body,(r["file"],title,"Full paragraph content check",norm(part)[:65])
        assert "Source register" in text
    if r["file"]=="public-fact-sheet.pdf":
        assert "2022 Census of Agriculture" in text,(f.name,"Original county observation year not visible")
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
    records.append({"file":f.name,"pages":pages,"bytes":f.stat().st_size,"sha256":r["sha256"],"pageWordCounts":body_counts,"sparsePagesForVisualReview":sparse,"completeParagraphsChecked":sum(len([t for t in re.split(r"\n\n+",section[1]) if t.strip()]) for paper in papers for section in paper["sections"]),"sourceUrlsVerified":len(expected_urls),"linkAnnotations":links,"paperBookmarks":len(outlines),"sectionBookmarks":sum(len(paper["sections"])+1 for paper in papers),"accessibilityStructure":accessibility})
(audit/"report.json").write_text(json.dumps({"commit":os.environ.get("GITHUB_SHA","local"),"asOf":data["asOf"],"edition":manifest["edition"],"documents":records},indent=2)+"\n")
print(json.dumps(records,indent=2))
