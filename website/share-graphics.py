"""UE-065B: original feed-native artwork, not text-heavy research cards.

Every image is an illustration, not a photograph or a claim about a real egg.
Generate landscape Open Graph artwork and square download artwork from the
same six evidence-bounded concepts. No remote assets, personal data or tracking.
"""
from pathlib import Path
import sys
import math
from PIL import Image, ImageDraw, ImageFont

OUT = Path(sys.argv[1]) / "downloads"
OUT.mkdir(parents=True, exist_ok=True)
CREAM = "#fff2d6"
INK = "#172f29"
GOLD = "#ffc44f"
GREEN = "#285643"
PAPER = "#f9e8bc"
NAVY = "#173344"
WHITE = "#fffaf0"

CONCEPTS = [
    ("UNWASHED", "≠ UNREGULATED", "Proposed Arkansas pathway: clean, labeled eggs.",
     "DISCUSSION DRAFT • NOT ENACTED", "law", "#254f38", "#ffcd60"),
    ("THE BLOOM IS NOT", "A FORCE FIELD.", "Clean eggs can still carry Salmonella.",
     "SCIENCE • PROTECTIVE BARRIER ≠ GUARANTEE", "shield", "#f6d58c", "#234b3a"),
    ("4,092", "SMALL-FLOCK FARMS", "Arkansas farms with 1–399 laying hens.",
     "2022 USDA CENSUS • NOT A COUNT OF EGG SELLERS", "farm", "#1c4851", "#ffd36c"),
    ("18 CLASSIFIED.", "32 UNRESOLVED.", "A 50-state review is not 50 proven precedents.",
     "DEC. 7, 2026 • SCOPED REGULATORY RESEARCH", "grid", "#f9e7bd", "#264c3c"),
    ("THE FRIDGE IS STILL", "ON THE TEAM.", "FDA home guidance: 40°F or below.",
     "FOOD SAFETY • REFRIGERATE SHELL EGGS", "fridge", "#d8e9e2", "#18394b"),
    ("A CALCULATOR IS NOT", "A CASH REGISTER.", "Modeled scenarios are not measured savings.",
     "ECONOMICS • NO OFFICIAL FISCAL ESTIMATE", "calculator", "#283e35", "#ffd275"),
]

def font(size, bold=True):
    try:
        return ImageFont.truetype("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf", int(size))
    except OSError:
        return ImageFont.load_default(size=int(size))

def fitted(draw, s, max_width, size, bold=True):
    while size > 17 and draw.textlength(s, font=font(size, bold)) > max_width:
        size -= 1
    return font(size, bold)

def label(draw, xy, s, width, size, fill, bold=True):
    draw.text(xy, s, font=fitted(draw,s,width,size,bold), fill=fill)

def egg(d, x,y,w,h,fill,outline=INK, width=4):
    pts=[]
    for i in range(100):
        t=2*math.pi*i/100
        pts.append((x+w/2+w/2*math.sin(t)*(0.83-0.17*math.cos(t)),
                    y+h/2-h/2*math.cos(t)))
    d.polygon(pts,fill=fill)
    d.line(pts+[pts[0]],fill=outline,width=width,joint="curve")
    d.arc((x+w*.24,y+h*.16,x+w*.68,y+h*.57),195,275,fill="#fff8df",width=max(2,width-1))

def comic(d,x,y,w,h,kind,accent):
    # A distinct visual metaphor for every resource; no stock photos, people or dense paragraphs.
    def P(a,b):return (int(x+a*w),int(y+b*h))
    def B(a,b,c,e):return (*P(a,b),*P(c,e))
    def line(points,fill=INK,width=5):
        d.line([P(a,b) for a,b in points],fill=fill,width=width,joint="curve")
    def box(a,b,c,e,fill,outline=INK,r=14,width=4):
        d.rounded_rectangle(B(a,b,c,e),radius=r,fill=fill,outline=outline,width=width)
    def E(a,b,c,e,fill):
        egg(d,*P(a,b),int(c*w),int(e*h),fill)
    if kind=="law":
        d.ellipse(B(.13,.1,.91,.88),fill="#ffc44f")
        box(.19,.55,.85,.84,"#9c6a3c",r=20)
        for a,fill in [(.24,"#f7e5b6"),(.45,"#c98651"),(.64,"#fff0cf")]:E(a,.18,.22,.50,fill)
        box(.64,.60,.94,.92,"#fff2d6",r=12)
        line([(.70,.75),(.77,.82),(.88,.68)],GREEN,10)
    elif kind=="shield":
        # Comic egg superhero, with a deliberately imperfect shield.
        d.ellipse(B(.12,.12,.91,.91),fill="#e8ab4c")
        for a,b in [(.15,.19),(.80,.21),(.11,.65),(.88,.69)]:
            line([(a,b),(a+.055,b+.04)],INK,5)
        d.polygon([P(.40,.44),P(.06,.78),P(.46,.88),P(.75,.56)],fill="#b74f39",outline=INK,width=4)
        E(.28,.08,.43,.73,"#f5d5a0")
        for a in [.43,.56]:d.ellipse(B(a,.36,a+.035,.40),fill=INK)
        d.arc(B(.46,.42,.56,.49),5,175,fill=INK,width=4)
        shield=[P(.64,.43),P(.92,.49),P(.88,.76),P(.78,.91),P(.66,.76)]
        d.polygon(shield,fill="#33735c",outline=INK,width=5)
        line([(.78,.50),(.73,.63),(.81,.66),(.75,.81)],CREAM,7)
    elif kind=="farm":
        d.ellipse(B(.10,.06,.94,.90),fill="#f2b94e")
        d.polygon([P(.08,.69),P(.45,.46),P(.93,.66),P(.93,.92),P(.08,.92)],fill="#789466")
        d.polygon([P(.14,.62),P(.14,.36),P(.40,.17),P(.66,.36),P(.66,.62)],fill="#af543a",outline=INK,width=4)
        d.polygon([P(.10,.38),P(.40,.13),P(.70,.38)],fill=INK)
        box(.33,.43,.49,.64,"#fae7bc",r=2)
        box(.50,.65,.94,.89,"#a97a42",r=12)
        for a,fill in [(.54,"#f7e5b6"),(.67,"#c98651"),(.79,"#fff0cf")]:E(a,.44,.17,.35,fill)
    elif kind=="grid":
        # Exactly 50 symbolic eggs: 18 green, 32 neutral. Not a geographic map.
        for j in range(50):
            row,col=divmod(j,10)
            E(.04+col*.095,.11+row*.15,.075,.119,"#39765d" if j<18 else "#e3c897")
    elif kind=="fridge":
        box(.20,.04,.80,.96,"#fff9e8",r=28,width=6)
        line([(.20,.37),(.80,.37)],INK,6)
        box(.28,.15,.68,.28,"#1e4d5d",r=9,width=3)
        label(d,P(.32,.175),"40°F",int(.32*w),max(23,int(h*.10)),WHITE)
        line([(.68,.47),(.68,.59)],INK,10)
        box(.28,.67,.72,.86,"#a4cbbd",r=9,width=3)
        for a,fill in [(.32,"#f7e5b6"),(.46,"#c98651"),(.59,"#fff0cf")]:E(a,.49,.12,.23,fill)
        for a in [.29,.67]:line([(a,.96),(a,.99)],INK,7)
    elif kind=="calculator":
        d.ellipse(B(.05,.05,.94,.95),fill="#d7a94c")
        box(.07,.12,.54,.90,"#fff0ca",r=20,width=6)
        box(.14,.20,.47,.35,"#234b3a",r=8,width=3)
        label(d,P(.17,.226),"SCENARIO",int(.27*w),max(18,int(h*.067)),WHITE)
        for row in range(3):
            for col in range(3):
                a,b=.14+.11*col,.45+.12*row
                box(a,b,a+.075,b+.075,"#ba8450",r=5,width=2)
        box(.65,.28,.90,.88,"#e6e8d5",r=12,width=4)
        for a in [.70,.76,.82]:line([(a,.36),(a,.57)],INK,3)
        line([(.62,.65),(.94,.35)],"#ba513c",13)
        line([(.62,.35),(.94,.65)],"#ba513c",13)

def render(index, fmt):
    a,b,sub,source,kind,bg,accent=CONCEPTS[index-1]
    square=fmt=="square"
    W,H=(1080,1080) if square else (1200,630)
    img=Image.new("RGB",(W,H),bg)
    d=ImageDraw.Draw(img)
    dark=kind in {"law","farm","calculator"}
    fg=CREAM if dark else INK
    # Printed editorial design: a short, high contrast heading and large visual.
    d.rectangle((0,0,W,13),fill=accent)
    label(d,(44,31),"ARKANSAS UNWASHED EGGS",W-88,23,fg)
    if square:
        title_y=106
        firstsize=142 if kind=="farm" else 78
        label(d,(48,title_y),a,W-96,firstsize,accent if dark else INK)
        second_y=title_y+(150 if kind=="farm" else 92)
        label(d,(48,second_y),b,W-96,75,fg)
        comic(d,220,second_y+104,640,430,kind,accent)
        label(d,(48,843),sub,W-96,35,fg,False)
        d.rectangle((0,914,W,H),fill=INK)
        label(d,(48,934),source,W-96,23,CREAM)
        label(d,(48,990),"unwashed-eggs.netlify.app",W-96,35,GOLD)
    else:
        d.line((44,79,W-44,79),fill=accent,width=3)
        label(d,(44,115),a,685,126 if kind=="farm" else 68,accent if dark else INK)
        label(d,(44,255 if kind=="farm" else 205),b,685,67,fg)
        # Keep the complete qualifier readable, separate from the illustration.
        f=font(31,False)
        words=sub.split()
        lines=[]; line=""
        for word in words:
            trial=(line+" "+word).strip()
            if line and d.textlength(trial,font=f)>655:lines.append(line);line=word
            else:line=trial
        if line:lines.append(line)
        for n,line in enumerate(lines):d.text((48,375+n*40),line,font=f,fill=fg)
        comic(d,735,103,425,414,kind,accent)
        d.rectangle((0,530,W,H),fill=INK)
        label(d,(44,543),source,W-88,21,CREAM)
        label(d,(44,578),"unwashed-eggs.netlify.app",W-88,26,GOLD)
    file=OUT/f"share-post-{index}{'-square' if square else ''}.png"
    img.save(file,optimize=True)

for i in range(1,len(CONCEPTS)+1):
    for fmt in ("landscape","square"):render(i,fmt)
print("Generated 12 original social illustrations: six landscape and six square.")
