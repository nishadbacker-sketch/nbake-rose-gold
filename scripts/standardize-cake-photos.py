import io,json,pathlib
from PIL import Image,ImageOps,ImageChops
import numpy as np
from scipy.ndimage import label
p=pathlib.Path("collection.html")
s=p.read_text(encoding="utf-8")
a=s.index("const data=")+11;b=s.index(";const key=",a)
d=json.loads(s[a:b])
report={}
for k,v in d.items():
    sources=v.get("preWhiteBackgroundImages",v["images"])[:]
    if len(sources)!=len(v["images"]): raise ValueError("Catalogue changed: "+k)
    v["preWhiteBackgroundImages"]=sources
    output=[]
    for i,path in enumerate(sources):
        with Image.open(path) as src:
            im=ImageOps.exif_transpose(src).convert("RGBA")
        alpha=im.getchannel("A")
        if alpha.getextrema()[0]<250:
            box=alpha.point(lambda x:255 if x>16 else 0).getbbox()
            if box: im=im.crop(box)
            method="alpha composite"
        else:
            arr=np.array(im)
            rgb=arr[:,:,:3]
            # Only replace near-black pixels connected to the outer border.
            # Preserve dark decorations enclosed by the cake silhouette.
            dark=rgb.max(axis=2)<=24
            labels,n=label(dark)
            edge=np.unique(np.concatenate([labels[0],labels[-1],labels[:,0],labels[:,-1]]))
            edge=edge[edge!=0]
            mask=np.isin(labels,edge)
            if mask.mean()>.015:
                arr[mask,3]=0
                im=Image.fromarray(arr)
                box=im.getchannel("A").getbbox()
                if box: im=im.crop(box)
                method="edge-connected dark background"
            else:
                # Existing white studio images: preserve the photograph and shadow.
                method="existing light background"
        scale=min(880/im.width,880/im.height)
        im=im.resize((max(1,round(im.width*scale)),max(1,round(im.height*scale))),Image.Resampling.LANCZOS)
        canvas=Image.new("RGB",(1000,1000),"white")
        canvas.paste(im,((1000-im.width)//2,(1000-im.height)//2),im)
        dest=pathlib.Path("assets/collections")/k/f"white-v2-{i+1:02}.webp"
        dest.parent.mkdir(parents=True,exist_ok=True)
        canvas.save(dest,"WEBP",lossless=True,method=6)
        output.append(dest.as_posix())
        report[dest.as_posix()]={"source":path,"name":v["names"][i],"method":method,"size":[1000,1000]}
    v["images"]=output
p.write_text(s[:a]+json.dumps(d,ensure_ascii=False,separators=(",",":"))+s[b:],encoding="utf-8")
pathlib.Path("assets/original-catalogue/occasions/white-background-report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
print("Standardized",len(report),"images")
