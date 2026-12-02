import json, pathlib, itertools
from PIL import Image,ImageOps
import imagehash
import numpy as np
from skimage.metrics import structural_similarity
p=pathlib.Path("collection.html")
s=p.read_text()
a=s.index("const data=")+11
b=s.index(";const key=",a)
d=json.loads(s[a:b])
report={}
def normalized(path):
    im=ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    return im
def representations(im):
    w,h=im.size
    out=[]
    for frac in (1,.9,.8,.7):
        dx=int(w*(1-frac)/2);dy=int(h*(1-frac)/2)
        crop=im.crop((dx,dy,w-dx,h-dy)).resize((128,128))
        out.append((imagehash.phash(crop),imagehash.dhash(crop),np.asarray(crop)))
    return out
def duplicate(a,b):
    best=0
    for ph,dh,x in a:
        for qh,eh,y in b:
            if ph-qh>10 or dh-eh>14: continue
            sim=structural_similarity(x,y,channel_axis=2,data_range=255)
            best=max(best,sim)
    return best
for k,v in d.items():
    rows=[dict(path=path,name=v["names"][i],credit=v.get("credits",{}).get(str(i+1))) for i,path in enumerate(v["images"])]
    # The originals are preferred. All non-source alternatives are archived
    # for categories where original photographs exist, rather than showing
    # visually repeated reinterpretations. Wedding has no source photos.
    orig=[r for r in rows if "recovered-original-" in r["path"] or (k=="girls" and "/original-" in r["path"])]
    candidates=orig if orig else rows
    # Retain signature images only where genuinely distinct from the source.
    candidates=candidates+[r for r in rows if r["path"].startswith("assets/Occasion-original/") and r not in candidates]
    kept=[]; rep=[]; removed=[]
    for row in candidates:
        rr=representations(normalized(row["path"]))
        scores=[duplicate(rr,other) for other in rep]
        if scores and max(scores)>=.78:
            j=int(np.argmax(scores))
            removed.append({"image":row["path"],"matches":kept[j]["path"],"ssim":round(scores[j],4)})
        else:
            kept.append(row);rep.append(rr)
    archived=[r["path"] for r in rows if r not in candidates]
    v["beforeVisualCleanup"]={"images":v["images"],"names":v["names"],"credits":v.get("credits",{})}
    v["images"]=[r["path"] for r in kept]
    v["names"]=[r["name"] for r in kept]
    v["credits"]={str(i+1):r["credit"] for i,r in enumerate(kept) if r["credit"]}
    report[k]={"before":len(rows),"after":len(kept),"similar_photo_pairs_removed":removed,"additional_designs_archived":archived}
p.write_text(s[:a]+json.dumps(d,ensure_ascii=False,separators=(",",":"))+s[b:])
pathlib.Path("assets/original-catalogue/occasions/visual-cleanup-report.json").write_text(json.dumps(report,indent=2))
print(json.dumps(report,indent=2))
