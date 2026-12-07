"""Generate the dated research editions from canonical site inputs."""
import argparse
import hashlib
import json
import re
from pathlib import Path
from reportlab.pdfgen.canvas import Canvas
from xml.sax.saxutils import escape, quoteattr

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether, HRFlowable, Table, TableStyle
from reportlab.pdfbase import pdfmetrics

GREEN=colors.HexColor("#254f38")
INK=colors.HexColor("#24392d")
MUTED=colors.HexColor("#536253")
RUST=colors.HexColor("#884b35")
LINE=colors.HexColor("#cbb17d")
EDITION="1.6"
TITLE="Arkansas Unwashed Egg Consumer Choice Act"
NOTICE="Discussion draft - not filed or enacted. Current law remains in effect. Independent legal and food-safety review outstanding."

styles={
 "title":ParagraphStyle("title",fontName="Times-Bold",fontSize=27,leading=30,textColor=GREEN,spaceAfter=12,keepWithNext=True),
 "cover":ParagraphStyle("cover",fontName="Times-Bold",fontSize=36,leading=40,textColor=GREEN,spaceAfter=16),
 "kicker":ParagraphStyle("kicker",fontName="Helvetica-Bold",fontSize=9.5,leading=13,textColor=RUST,spaceAfter=8,keepWithNext=True),
 "meta":ParagraphStyle("meta",fontName="Helvetica",fontSize=10,leading=14,textColor=MUTED,spaceAfter=10),
 "notice":ParagraphStyle("notice",fontName="Helvetica-Bold",fontSize=10,leading=14,textColor=RUST,backColor=colors.HexColor("#f4eadb"),borderPadding=9,spaceBefore=6,spaceAfter=15),
 "heading":ParagraphStyle("heading",fontName="Times-Bold",fontSize=16,leading=20,textColor=GREEN,spaceBefore=10,spaceAfter=5,keepWithNext=True),
 "body":ParagraphStyle("body",fontName="Times-Roman",fontSize=11.5,leading=15,textColor=INK,spaceAfter=8,allowWidows=0,allowOrphans=0),
 "refs":ParagraphStyle("refs",fontName="Helvetica",fontSize=9,leading=12,textColor=MUTED,spaceAfter=8),
 "source":ParagraphStyle("source",fontName="Helvetica",fontSize=9,leading=10.5,textColor=INK,spaceAfter=3,splitLongWords=True),
 "toc":ParagraphStyle("toc",fontName="Helvetica",fontSize=12,leading=17,textColor=INK,spaceAfter=12),
}
styles.update({
 "panel_label":ParagraphStyle("panel_label",fontName="Helvetica-Bold",fontSize=9,leading=12,textColor=GREEN),
 "panel_value":ParagraphStyle("panel_value",fontName="Helvetica-Bold",fontSize=18,leading=21,textColor=GREEN),
 "panel_caption":ParagraphStyle("panel_caption",fontName="Helvetica",fontSize=9,leading=12,textColor=MUTED,spaceAfter=7),
 "small_heading":ParagraphStyle("small_heading",fontName="Helvetica-Bold",fontSize=10,leading=13,textColor=GREEN,spaceBefore=9,spaceAfter=5,keepWithNext=True),
 "section_number":ParagraphStyle("section_number",fontName="Helvetica-Bold",fontSize=8.5,leading=11,textColor=RUST,spaceBefore=6,spaceAfter=0,keepWithNext=True),
})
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
def marked(flow,key,title,level):
    flow.outline=(key,title,level)
    return flow

class ResearchDocument(SimpleDocTemplate):
    def afterFlowable(self,flowable):
        if hasattr(flowable,"outline"):
            key,title,level=flowable.outline
            self.canv.bookmarkPage(key)
            self.canv.addOutlineEntry(title,key,level=level,closed=(level==0))

def panel(paper,inputs):
    pid=paper["id"]
    econ=inputs["economics"]["inventory"]["year2022"]
    science=inputs["science"]
    states=inputs["states"]["stats"]
    legal=inputs["legal"]
    small=sum(b["farms"] for b in econ["bands"][:3])
    small_layers=sum(b["layers"] for b in econ["bands"][:3])
    if pid=="economics":
        metrics=[(f"{econ['farms']:,}","Farms with layers"),(f"{small:,}","Farms with 1–399 layers"),(f"{100*small_layers/econ['layers']:.2f}%","Share of layer inventory")]
        caption="USDA 2022 Table 30. Counts describe farm inventories, not sellers or eligibility. The 400–3,199 band crosses 700."
    elif pid=="science":
        metrics=[(str(len(science["evidence"])),"Evidence records"),(str(sum(bool(e.get("fullTextVerified")) for e in science["evidence"])),"Selected full-text reviews"),(str(sum(e.get("expertReviewed") is True for e in science["evidence"])),"Independent expert reviews")]
        caption="Project evidence register. Review counts describe research coverage, not evidence strength or relative safety."
    elif pid=="precedents":
        metrics=[(str(states["screened"]),"States screened"),(str(states["classified"]),"Scoped classifications"),(str(states["screened"]-states["classified"]),"Unresolved")]
        caption="Project regulatory register. Classifications are pathway-specific; no completed legal reviews."
    elif pid=="legal":
        metrics=[(str(len(legal["state"])),"State statute records"),(str(len(legal["federal"])),"Federal rule records"),("Pending","Counsel review")]
        caption="Dated project crosswalk, not an authoritative consolidated legal review."
    else:
        metrics=[("Draft","Proposal status"),("Pending","Agency review"),("Pending","Counsel review")]
        caption="Proposed implementation sequence; no enacted authority, confirmed operational date or agency approval."
    table=Table([[p(v,"panel_value") for v,t in metrics],[p(t,"panel_label") for v,t in metrics]],colWidths=[168,168,168],hAlign="LEFT")
    table.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,-1),colors.HexColor("#e9eee3")),("VALIGN",(0,0),(-1,-1),"TOP"),("LEFTPADDING",(0,0),(-1,-1),10),("RIGHTPADDING",(0,0),(-1,-1),10),("TOPPADDING",(0,0),(-1,0),9),("BOTTOMPADDING",(0,1),(-1,1),9),("LINEBELOW",(0,1),(-1,1),0.6,GREEN)]))
    result=[p("RESEARCH AT A GLANCE","small_heading"),table,p(caption,"panel_caption")]
    if pid in ("economics","precedents"):
        rows=[("Share of farms",small,econ["farms"]),("Share of layers",small_layers,econ["layers"])] if pid=="economics" else [("Classified",states["classified"],states["screened"]),("Unresolved",states["screened"]-states["classified"],states["screened"])]
        from reportlab.graphics.shapes import Drawing,Rect
        data=[]
        for label,n,d in rows:
            chart=Drawing(232,11)
            chart.add(Rect(0,1,232,9,fillColor=colors.HexColor("#e3e0d4"),strokeColor=None))
            if n: chart.add(Rect(0,1,232*n/d,9,fillColor=GREEN,strokeColor=None))
            data.append([p(label,"panel_label"),chart,p(f"{100*n/d:.2f}%","panel_label")])
        bars=Table(data,colWidths=[150,264,90],hAlign="LEFT")
        bars.setStyle(TableStyle([("VALIGN",(0,0),(-1,-1),"MIDDLE"),("LEFTPADDING",(0,0),(-1,-1),0),("RIGHTPADDING",(0,0),(-1,-1),6),("TOPPADDING",(0,0),(-1,-1),3),("BOTTOMPADDING",(0,0),(-1,-1),3)]))
        result.extend([bars,Spacer(1,5)])
    return KeepTogether(result)

def paper_story(paper,data,inputs):
    version=paper.get("version","0.1")
    result=[p("WORKING PAPER  /  "+paper["id"].upper(),"kicker"),marked(p(paper["title"],"title"),"paper-"+paper["id"],paper["title"],0),
            p(f'{paper["subtitle"]}  |  Paper v{version}  |  Research snapshot {data["asOf"]}',"meta"),
            p(NOTICE,"notice"),panel(paper,inputs),p(data["researchMethod"],"body")]
    for i,(heading,body,refs) in enumerate(paper["sections"],1):
        # Keep the implementation conclusion with its source register.
        if paper["id"]=="implementation" and i==len(paper["sections"]):
            result.append(PageBreak())
        if not refs or any(not isinstance(n,int) or n<1 or n>len(paper["sources"]) for n in refs):
            raise ValueError("Invalid citation mapping")
        result.extend([p(f"SECTION {i:02d} / {len(paper['sections']):02d}","section_number"),marked(p(heading,"heading"),f"{paper['id']}-section-{i}",heading,1)])
        result.extend(p(t) for t in re.split(r"\n\n+",body) if t.strip())
        result.append(rich("Sources: "+", ".join(url_markup(paper["sources"][n-1][1],f"[{n}]") for n in refs),"refs"))
    if paper["id"]=="economics":
        result.append(PageBreak())
    result.extend([HRFlowable(width="100%",thickness=0.7,color=LINE,spaceBefore=12,spaceAfter=4),marked(p("Source register","heading"),paper["id"]+"-sources","Source register",1),p("Numbered references are local to this paper. Original source links are provided for independent examination.","panel_caption")])
    entries=[source_entry(label,url,i) for i,(label,url) in enumerate(paper["sources"],1)]
    # Keep a meaningful final reference group together for longer bibliographies.
    # The group remains well below a full page; no body text or URLs are removed.
    if paper["id"] in ("legal","science","precedents") and len(entries)>20:
        result.extend(KeepTogether([entry]) for entry in entries[:-10])
        result.append(KeepTogether([p("Source register - concluding references","small_heading"),*entries[-10:]]))
    else:
        result.extend(KeepTogether([entry]) for entry in entries)
    return result
def english_canvas(*args,**kwargs):
    # DocTemplate supplies lang explicitly (including None), which overrides
    # functools.partial defaults. Set the effective argument at construction.
    kwargs['lang']='en-US'
    return Canvas(*args,**kwargs)

def build_pdf(dest,title,story,asof,subject):
    doc=ResearchDocument(str(dest),pagesize=letter,rightMargin=48,leftMargin=48,topMargin=60,bottomMargin=55,
                          title=title,author="Arkansas Unwashed Eggs - independent research",
                          subject=subject,keywords="discussion draft, research, "+asof,invariant=1)
    doc.build(story,onFirstPage=header,onLaterPages=header,canvasmaker=english_canvas)
    return {"file":dest.name,"title":title,"sha256":hashlib.sha256(dest.read_bytes()).hexdigest(),"bytes":dest.stat().st_size}
def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("out",type=Path)
    args=ap.parse_args()
    downloads=args.out/"downloads"
    source=Path("website/public-resources.json")
    data=json.loads(source.read_text(encoding="utf-8"))
    inputs={k:json.loads(Path("research/data/"+f).read_text(encoding="utf-8")) for k,f in {"economics":"agricultural-economics.json","science":"scientific-evidence.json","states":"state-egg-regulations.json","legal":"legal-intelligence.json"}.items()}
    manifest={"edition":EDITION,"asOf":data["asOf"],"snapshotKind":"Compilation date; original source dates and review limitations retained","documentLanguage":"en-US","status":"discussion_draft_review_outstanding","documents":[]}
    for paper in data["papers"]:
        name="research-paper-"+paper["id"]+".pdf"
        rec=build_pdf(downloads/name,paper["title"],paper_story(paper,data,inputs),data["asOf"],"Working paper v"+paper["version"])
        rec.update({"sourceVersion":paper["version"],"sourceSections":len(paper["sections"]),"sourceEntries":len(paper["sources"]),"sourceWords":sum(len(s[1].split()) for s in paper["sections"])})
        manifest["documents"].append(rec)
    cover=[Spacer(1,28),p("RESEARCH COLLECTION  /  EDITION "+EDITION,"kicker"),p(TITLE,"cover"),
           p("Legislative research collection","title"),p("Research snapshot "+data["asOf"],"meta"),p(NOTICE,"notice"),
           p("Contents · select a paper to navigate","heading")]
    for i,paper in enumerate(data["papers"],1):
        cover.append(rich(f'<b>{i:02d}</b>  <link href="#paper-{paper["id"]}" color="#254f38">{escape(paper["title"])}</link>  |  v{paper["version"]}',"toc"))
    cover.append(p("The numbered references restart in each paper. This collection is not an official legislative document or an independent review.","meta"))
    cover.append(p(f'{len(data["papers"])} working papers  |  {sum(len(paper["sections"]) for paper in data["papers"])} sections  |  {sum(len(s[1].split()) for paper in data["papers"] for s in paper["sections"]):,} research words',"meta"))
    for paper in data["papers"]:
        cover.extend([PageBreak(),*paper_story(paper,data,inputs)])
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
    for k,f in {"economics":"agricultural-economics.json","science":"scientific-evidence.json","states":"state-egg-regulations.json","legal":"legal-intelligence.json"}.items():
        path=Path("research/data")/f
        manifest["sourceHashes"][str(path)]=hashlib.sha256(path.read_bytes()).hexdigest()
    manifest["design"]={"format":"US Letter","navigation":"PDF bookmarks and linked collection contents","sourceRegister":"compact numbered links; final ten legal, science and precedents citations kept together; implementation conclusion on dedicated final section page; economics source register on dedicated reference page","analytics":"canonical dataset snapshots; no new research findings"}
    (downloads/"publication-manifest.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf-8")
    print("Generated",len(manifest["documents"]),"versioned PDF editions.")
if __name__=="__main__":main()
