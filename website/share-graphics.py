"""UE-066: original owner photography as feed-native social creative.

No generated people, stock photos, or unverified safety/economic claims.
Every piece has square and wide variants. Text is kept outside the main
photographic focal point where feasible. All original image rights retained.
"""
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT=Path(sys.argv[1])
OUT=ROOT/"downloads"
OUT.mkdir(parents=True,exist_ok=True)
PHOTOS=ROOT/"photos"
CREAM="#fff2dc"
INK="#162d26"
GOLD="#ffce69"
# Photo, headline lines, short qualifier, source/footer, visual treatment, focal point
CONCEPTS=[
 ("carton",["UNWASHED DOES NOT","MEAN UNREGULATED."],"Proposed pathway: clean, labeled eggs.","ARKANSAS DISCUSSION DRAFT • NOT ENACTED","split",(.52,.70)),
 ("washed-close",["THE BLOOM IS NOT","A FORCE FIELD."],"Clean eggs can still carry Salmonella.","EGG SCIENCE • READ THE EVIDENCE","split",(.50,.50)),
 ("harvest",["4,092","SMALL-FLOCK FARMS"],"Arkansas farms with 1–399 laying hens.","2022 USDA CENSUS • NOT A COUNT OF EGG SELLERS","split",(.50,.50)),
 ("flock",["18 CLASSIFIED.","32 UNRESOLVED."],"50-state regulatory research.","DEC. 7, 2026 • SCOPED RESEARCH","split",(.55,.55)),
 ("bowl",["THE FRIDGE IS STILL","ON THE TEAM."],"FDA home guidance: 40°F or below.","FOOD SAFETY • REFRIGERATE SHELL EGGS","split",(.50,.50)),
 ("trays",["A CALCULATOR IS NOT","A CASH REGISTER."],"Modeled scenarios are not measured savings.","ECONOMICS • NOT AN OFFICIAL FISCAL ESTIMATE","split",(.50,.50)),
 ("washed",["200 EGGS.","100–200 MINUTES."],"At 30–60 seconds per egg.","PRODUCER ESTIMATE • GROSS WASHING LABOR, NOT NET SAVINGS","split",(.50,.50)),
 ("manager",["ANOTHER STAFF MEETING?","I’VE GOT EGGS TO LAY."],"","STRAIGHT FROM THE COOP","meme",(.38,.24)),
 ("rooster",["THE HENS PRODUCE.","I SUPERVISE."],"Chief Operating Rooster","STRAIGHT FROM THE COOP","meme",(.58,.39)),
 ("flock",["MONDAY MORNING","STAFF MEETING."],"Breakfast Department","STRAIGHT FROM THE COOP","meme",(.53,.50)),
 ("rockstar",["BAD FEATHER DAY?","NEVER HEARD OF IT."],"","STRAIGHT FROM THE COOP","meme",(.56,.38)),
 ("trays",["THE ORIGINAL","VARIETY PACK."],"Shell color does not establish safety.","EGG DIVERSITY • READ THE SCIENCE","meme",(.50,.48)),
]
def font(size,bold=True):
    name="DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    try:return ImageFont.truetype(name,int(size))
    except OSError:return ImageFont.load_default(size=int(size))
def fit(draw,text,width,size,bold=True):
    while size>15 and draw.textlength(text,font=font(size,bold))>width:size-=1
    return font(size,bold)
def label(draw,x,y,text,width,size,color,bold=True):
    if not text:return
    f=fit(draw,text,width,size,bold)
    draw.text((x,y),text,font=f,fill=color,anchor="lt")
def photo(id,size,focus):
    with Image.open(PHOTOS/("owner-"+id+".jpg")) as im:
        return ImageOps.fit(im.convert("RGB"),size,Image.Resampling.LANCZOS,centering=focus)
def render(index,fmt):
    id,heads,sub,footer,style,focus=CONCEPTS[index-1]
    square=fmt=="square"
    W,H=(1080,1080) if square else (1200,630)
    canvas=Image.new("RGB",(W,H),INK)
    d=ImageDraw.Draw(canvas)
    if style=="meme":
        top,bottom=(160,195) if square else (112,130)
        canvas.paste(photo(id,(W,H-top-bottom),focus),(0,top))
        label(d,34,22,heads[0],W-68,72 if square else 61,CREAM)
        label(d,34,top-39,footer,W-68,24 if square else 19,GOLD)
        y=H-bottom+23
        label(d,34,y,heads[1],W-68,76 if square else 58,CREAM)
        if sub:label(d,34,y+(77 if square else 55),sub,W-68,29 if square else 21,GOLD,False)
        label(d,34,H-38 if square else H-27,"unwashed-eggs.netlify.app",W-68,26 if square else 18,CREAM,False)
    elif square:
        # Editorial poster: generous photographic area with an independent typography block.
        canvas.paste(photo(id,(W,575),focus),(0,0))
        d.rectangle((0,575,W,585),fill=GOLD)
        label(d,42,612,heads[0],W-84,110 if index==3 else 76,GOLD)
        label(d,42,735 if index==3 else 704,heads[1],W-84,70,CREAM)
        label(d,42,830,sub,W-84,35,CREAM,False)
        d.line((42,909,W-42,909),fill="#6c8b70",width=2)
        label(d,42,934,footer,W-84,25,GOLD)
        label(d,42,996,"unwashed-eggs.netlify.app",W-84,32,CREAM,False)
    else:
        canvas.paste(photo(id,(526,H),focus),(674,0))
        d.rectangle((668,0,674,H),fill=GOLD)
        label(d,38,32,"ARKANSAS UNWASHED EGGS",590,23,GOLD)
        label(d,38,125,heads[0],596,120 if index==3 else 61,GOLD)
        label(d,38,258 if index==3 else 205,heads[1],596,58,CREAM)
        label(d,38,367,sub,596,31,CREAM,False)
        d.line((38,480,626,480),fill="#6c8b70",width=2)
        label(d,38,502,footer,590,22,GOLD)
        label(d,38,572,"unwashed-eggs.netlify.app",590,24,CREAM,False)
    dest=OUT/f"share-post-{index}{'-square' if square else ''}.png"
    canvas.save(dest,optimize=True)
for index in range(1,len(CONCEPTS)+1):
    for fmt in ("wide","square"):render(index,fmt)
print("Generated 24 photography-led social assets from 12 creative concepts.")
