"""Generate the dated research editions from canonical site inputs."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether, HRFlowable
from reportlab.pdfbase import pdfmetrics

GREEN=colors.HexColor("#254f38")
INK=colors.HexColor("#24392d")
MUTED=colors.HexColor("#536253")
RUST=colors.HexColor("#884b35")
LINE=colors.HexColor("#cbb17d")
EDITION="1.1"
TITLE="Arkansas Unwashed Egg Consumer Choice Act"
NOTICE="Discussion draft - not filed or enacted. Current law remains in effect. Independent legal and food-safety review outstanding."

styles={
 "title":ParagraphStyle("title",fontName="Times-Bold",fontSize=27,leading=30,textColor=GREEN,spaceAfter=12,keepWithNext=True),
 "cover":ParagraphStyle("cover",fontName="Times-Bold",fontSize=36,leading=40,textColor=GREEN,spaceAfter=16),
 "kicker":ParagraphStyle("kicker",fontName="Helvetica-Bold",fontSize=9.5,leading=13,textColor=RUST,spaceAfter=8,keepWithNext=True),
 "meta":ParagraphStyle("meta",fontName="Helvetica",fontSize=10,leading=14,textColor=MUTED,spaceAfter=10),
 "notice":ParagraphStyle("notice",fontName="Helvetica-Bold",fontSize=10,leading=14,textColor=RUST,backColor=colors.HexColor("#f4eadb"),borderPadding=9,spaceBefore=6,spaceAfter=15),
 "heading":ParagraphStyle("heading",fontName="Times-Bold",fontSize=16,leading=20,textColor=GREEN,spaceBefore=12,spaceAfter=5,keepWithNext=True),
 "body":ParagraphStyle("body",fontName="Times-Roman",fontSize=11.5,leading=15.5,textColor=INK,spaceAfter=8,allowWidows=0,allowOrphans=0),
 "refs":ParagraphStyle("refs",fontName="Helvetica",fontSize=9,leading=12,textColor=MUTED,spaceAfter=8),
 "source":ParagraphStyle("source",fontName="Helvetica",fontSize=9,leading=11.5,textColor=INK,spaceAfter=5,splitLongWords=True),
 "toc":ParagraphStyle("toc",fontName="Helvetica",fontSize=12,leading=17,textColor=INK,spaceAfter=12),
}
def p(text,style="body"):
    return Paragraph(escape(str(text)).replace("\n","<br/>"),styles[style])
def rich(markup,style):
    return Paragraph(markup,styles[style])
def url_markup(url,label):
    if not url.startswith("https://"):
        raise ValueError("Non-HTTPS citation: "+url)
    return '<link href='+quoteattr(url)+' color="#254f38">'+escape(label)+'</link>'
def source_entry(label,url,number=None):
    prefix=f"[{number}] " if number is not None else ""
    return rich("<b>"+escape(prefix+label)+"</b><br/>"+url_markup(url,url),"source")
def header(canvas,doc):
    w,h=letter
    canvas.saveState()
    canvas.setFillColor(GREEN)
    canvas.rect(0,h-13,w,13,fill=1,stroke=0)
    canvas.setFont("Helvetica-Bold",9)
    canvas.drawString(48,h-34,"ARKANSAS UNWASHED EGGS  /  INDEPENDENT RESEARCH")
    canvas.setStrokeColor(LINE)
    canvas.line(48,h-44,w-48,h-44)
    canvas.line(48,42,w-48,42)
    canvas.setFillColor(MUTED)
    canvas.setFont("Helvetica",8.5)
    canvas.drawString(48,27,"Research edition "+EDITION+"  |  Discussion draft  |  Review outstanding")
    canvas.drawRightString(w-48,27,"Page "+str(doc.page))
    canvas.restoreState()
def paper_story(paper,data):
    version=paper.get("version","0.1")
    result=[p("WORKING PAPER  /  "+paper["id"].upper(),"kicker"),p(paper["title"],"title"),
            p(f'{paper["subtitle"]}  |  Paper v{version}  |  Research snapshot {data["asOf"]}',"meta"),
            p(NOTICE,"notice"),p(data["researchMethod"],"body")]
    for heading,body,refs in paper["sections"]:
        if not refs or any(not isinstance(n,int) or n<1 or n>len(paper["sources"]) for n in refs):
            raise ValueError("Invalid citation mapping")
        result.append(p(heading,"heading"))
        result.extend(p(t) for t in re.split(r"\n\n+",body) if t.strip())
        result.append(rich("Sources: "+", ".join(url_markup(paper["sources"][n-1][1],f"[{n}]") for n in refs),"refs"))
    result.extend([PageBreak(),p("SOURCE REGISTER  /  "+paper["id"].upper(),"kicker"),p(paper["title"],"title"),p("Source register","heading")])
    result.extend(KeepTogether([source_entry(label,url,i)]) for i,(label,url) in enumerate(paper["sources"],1))
    return result
def build_pdf(dest,title,story,asof,subject):
    doc=SimpleDocTemplate(str(dest),pagesize=letter,rightMargin=48,leftMargin=48,topMargin=60,bottomMargin=55,
                          title=title,author="Arkansas Unwashed Eggs - independent research",
                          subject=subject,keywords="discussion draft, research, "+asof,invariant=1)
    doc.build(story,onFirstPage=header,onLaterPages=header)
    return {"file":dest.name,"title":title,"sha256":hashlib.sha256(dest.read_bytes()).hexdigest(),"bytes":dest.stat().st_size}
def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("out",type=Path)
    args=ap.parse_args()
    downloads=args.out/"downloads"
    source=Path("website/public-resources.json")
    data=json.loads(source.read_text(encoding="utf-8"))
    manifest={"edition":EDITION,"asOf":data["asOf"],"status":"discussion_draft_review_outstanding","documents":[]}
    for paper in data["papers"]:
        name="research-paper-"+paper["id"]+".pdf"
        rec=build_pdf(downloads/name,paper["title"],paper_story(paper,data),data["asOf"],"Working paper v"+paper["version"])
        rec.update({"sourceVersion":paper["version"],"sourceSections":len(paper["sections"]),"sourceEntries":len(paper["sources"]),"sourceWords":sum(len(s[1].split()) for s in paper["sections"])})
        manifest["documents"].append(rec)
    cover=[Spacer(1,48),p("RESEARCH COLLECTION  /  EDITION "+EDITION,"kicker"),p(TITLE,"cover"),
           p("Five working research papers","title"),p("Research snapshot "+data["asOf"],"meta"),p(NOTICE,"notice"),
           p("Contents","heading")]
    for i,paper in enumerate(data["papers"],1):
        cover.append(p(f'{i:02d}  {paper["title"]}  |  v{paper["version"]}',"toc"))
    cover.append(p("The numbered references restart in each paper. This collection is not an official legislative document or an independent review.","meta"))
    for paper in data["papers"]:
        cover.extend([PageBreak(),*paper_story(paper,data)])
    manifest["documents"].append(build_pdf(downloads/"legislative-research-packet.pdf",TITLE+" - working research collection",cover,data["asOf"],"Five working papers"))
    factpath=downloads/"public-fact-sheet.md"
    text=factpath.read_text(encoding="utf-8")
    lines=text.splitlines()
    assert lines[0].startswith("# ")
    fact=[p("PUBLIC FACTUAL REFERENCE  /  EDITION "+EDITION,"kicker"),p(lines[0][2:],"title")]
    for line in lines[1:]:
        if not line.strip():continue
        if line.startswith("## "):
            if line=="## Egg quality is not egg safety":
                fact.extend([PageBreak(),p("PUBLIC FACTUAL REFERENCE  /  CONTINUED","kicker")])
            fact.append(p(line[3:],"heading"))
        elif line.startswith("- ["):
            match=re.fullmatch(r"- \[(.+)\]\((https://.+)\)",line)
            if not match:raise ValueError("Unrecognized fact-sheet citation: "+line)
            fact.append(KeepTogether([source_entry(*match.groups())]))
        elif line.startswith("**Limitations:** "):
            fact.append(rich("<b>Limitations:</b> "+escape(line[len("**Limitations:** "):]),"body"))
        else:fact.append(p(line,"body"))
    manifest["documents"].append(build_pdf(downloads/"public-fact-sheet.pdf","Arkansas unwashed eggs - factual reference sheet",fact,data["asOf"],"Public factual reference"))
    manifest["sourceHashes"]={"website/public-resources.json":hashlib.sha256(source.read_bytes()).hexdigest(),"downloads/public-fact-sheet.md":hashlib.sha256(factpath.read_bytes()).hexdigest()}
    (downloads/"publication-manifest.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf-8")
    print("Generated",len(manifest["documents"]),"versioned PDF editions.")
if __name__=="__main__":main()
