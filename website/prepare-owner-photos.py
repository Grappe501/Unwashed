"""Generate face-free, metadata-stripped website derivatives from owner files."""
from pathlib import Path
import hashlib, json, sys
from PIL import Image, ImageOps
out=Path(sys.argv[1])/"photos"
out.mkdir(parents=True,exist_ok=True)
root=Path("website/owner-photography")
data=json.loads((root/"manifest.json").read_text(encoding="utf-8"))
published=[]
for a in data["assets"]:
    source=root/a["file"]
    if not source.is_file():
        raise FileNotFoundError(source)
    if not a["publish"]:
        continue
    with Image.open(source) as original:
        im=ImageOps.exif_transpose(original).convert("RGB")
    if a["crop"]:
        l,t,r,b=a["crop"]
        w,h=im.size
        im=im.crop((round(l*w),round(t*h),round(r*w),round(b*h)))
    im.thumbnail((1440,1440),Image.Resampling.LANCZOS)
    dest=out/(a["id"]+".jpg")
    # New RGB image and explicit save: no original EXIF, GPS, or ICC payload.
    clean=Image.new("RGB",im.size);clean.paste(im)
    clean.save(dest,quality=86,optimize=True,progressive=True)
    raw=dest.read_bytes()
    published.append({**a,"width":im.width,"height":im.height,"bytes":len(raw),"sha256":hashlib.sha256(raw).hexdigest()})
# Compatibility aliases for pre-existing image slots.
for alias,owner in {"eggs":"owner-bowl","hen":"owner-pasture","capitol":"owner-capitol"}.items():
    (out/(alias+".jpg")).write_bytes((out/(owner+".jpg")).read_bytes())
(out/"owner-manifest.json").write_text(json.dumps({"published":published,"referenceOnly":[a["id"] for a in data["assets"] if not a["publish"]]},indent=2)+"\n",encoding="utf-8")
print(f"Owner photography: {len(published)} published derivatives; original files remain outside dist.")
