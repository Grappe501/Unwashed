"""UE-073: typeset source-exact legislative preview images.

The PNGs are illustrative document facsimiles, not official legislative
publications. All words are taken from the versioned source (apart from
explicit document-status and page-number labels). No bill number, sponsors,
filing stamps, official seals, or amendment history are invented.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import hashlib
import json
import re
import sys
import textwrap

root=Path(sys.argv[1])/"downloads"/"bill-visuals"
root.mkdir(parents=True,exist_ok=True)
source=Path("research/legislation/UE-007_WORKING_BILL_v0.1.md")
raw=source.read_bytes()
draft=raw.decode("utf-8")
def extract(start,end):
    a=draft.index(start)
    b=draft.index(end,a+len(start))
    return draft[a:b].strip()
sections={
    "b":extract("## Preferred working option B","## Alternative A"),
    "a":extract("## Alternative A","## Alternative C"),
    "c":extract("## Alternative C","## Unresolved decisions"),
}
assert "BE IT ENACTED BY" in sections["b"]
assert "not drafted for filing" in sections["c"]
W,H=1530,1980
MARGIN=140
INK="#161616"
RUST="#8c3026"
def font(name,size):
    return ImageFont.truetype(name,size)
body=font("DejaVuSansMono.ttf",25)
bold=font("DejaVuSansMono-Bold.ttf",25)
head=font("DejaVuSans-Bold.ttf",28)
small=font("DejaVuSans.ttf",21)
smallbold=font("DejaVuSans-Bold.ttf",21)
measure=ImageDraw.Draw(Image.new("RGB",(W,H)))
max_chars=int((W-2*MARGIN-67)/measure.textlength("M",font=body))
def wrap(source_text):
    rows=[]
    for i,line in enumerate(source_text.splitlines()):
        if not line.strip():
            rows.append(("",False))
            continue
        # Markdown heading marker is presentation, not legal wording.
        line=line.removeprefix("## ")
        emph=i==0 or line.startswith(("SECTION ","BE IT ENACTED","AN ACT TO AMEND"))
        lines=textwrap.wrap(line,width=max_chars,break_long_words=False,break_on_hyphens=False,replace_whitespace=False)
        if any(len(s)>max_chars for s in lines):
            raise ValueError("Unbreakable legislative line")
        rows.extend((s,emph) for s in lines)
    # Verify that typesetting preserved every non-formatting token in order.
    expected=re.sub(r"(?m)^## ","",source_text).split()
    assert " ".join(s for s,_ in rows).split()==expected
    return rows
def sha(b):return hashlib.sha256(b).hexdigest()
docs=[]
for key in ("b","a","c"):
    text=sections[key]
    status={"b":"PREFERRED WORKING DRAFT","a":"ALTERNATIVE AMENDMENT EXCERPT","c":"POLICY CONCEPT - NOT BILL TEXT"}[key]
    rows=wrap(text)
    capacity=39
    chunks=[rows[i:i+capacity] for i in range(0,len(rows),capacity)]
    pages=[]
    for i,chunk in enumerate(chunks,1):
        im=Image.new("RGB",(W,H),"white")
        d=ImageDraw.Draw(im)
        d.text((MARGIN,72),"DISCUSSION DRAFT v0.1",font=head,fill=RUST)
        d.text((W-MARGIN,77),"NOT FILED OR ENACTED",font=smallbold,fill=RUST,anchor="ra")
        d.line((MARGIN,121,W-MARGIN,121),fill="#555555",width=2)
        d.text((MARGIN,143),"Arkansas Unwashed Egg Consumer Choice Act of 2027",font=head,fill=INK)
        d.text((MARGIN,190),f"OPTION {key.upper()} | {status}",font=smallbold,fill=INK)
        d.text((MARGIN,226),"December 6, 2026 | Unofficial research facsimile",font=small,fill=INK)
        d.line((MARGIN,266,W-MARGIN,266),fill="#999999",width=1)
        for j,(line,strong) in enumerate(chunk):
            y=300+j*39
            # Editorial line numbers are visual reference aids, not official locators.
            if line:
                d.text((MARGIN+36,y),str((i-1)*capacity+j+1),font=small,fill="#666666",anchor="ra")
                d.text((MARGIN+67,y),line,font=bold if strong else body,fill=INK)
        d.line((MARGIN,1850,W-MARGIN,1850),fill="#999999",width=1)
        d.text((MARGIN,1875),"NOT COUNSEL-APPROVED | No assigned bill number or sponsor",font=small,fill=RUST)
        d.text((W-MARGIN,1875),f"{i} / {len(chunks)}",font=smallbold,fill=INK,anchor="ra")
        d.text((MARGIN,1910),"Preview only. Read the source text for authoritative draft wording.",font=small,fill=INK)
        name=f"option-{key}-page-{i}.png"
        file=root/name
        im.save(file,optimize=True)
        pages.append({"page":i,"path":"/downloads/bill-visuals/"+name,"width":W,"height":H,"sha256":sha(file.read_bytes())})
    docs.append({"id":key,"status":status,"sourceSha256":sha(text.encode()),"pages":pages,"textKind":"policy_concept" if key=="c" else "draft_excerpt"})
(root/"manifest.json").write_text(json.dumps({"source":str(source),"sourceSha256":sha(raw),"draftVersion":"0.1","documents":docs},indent=2)+"\n",encoding="utf-8")
print("Bill document facsimiles: "+str(sum(len(d["pages"]) for d in docs))+" pages; 3 distinct options.")
