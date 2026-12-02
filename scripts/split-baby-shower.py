import json,pathlib
import numpy as np
from PIL import ImageFilter
from PIL import Image,ImageOps
from scipy.ndimage import label
p=pathlib.Path("collection.html")
s=p.read_text(encoding="utf-8")
a=s.index("const data=")+11;b=s.index(";const key=",a)
d=json.loads(s[a:b]);v=d["baby-shower"]
names=["Lavender Moonlight Baby","Blue Teddy Clothesline","Little Princess Pink Booties","Sage Crescent Teddy","Teddy Balloon Celebration","Pink Booties Little One","Blue Royal Baby Elephant","Ivory Floral Baby Booties"]
paths=[]
for group in (1,2):
    path=pathlib.Path(f"assets/original-catalogue/occasions/baby-shower/photo-0{group}.png")
    im=ImageOps.exif_transpose(Image.open(path)).convert("RGBA")
    arr=np.array(im)
    if arr[:,:,3].min()>=250:
        dark=arr[:,:,:3].max(axis=2)<=24
        labs,n=label(dark)
        edge=np.unique(np.concatenate([labs[0],labs[-1],labs[:,0],labs[:,-1]]))
        mask=np.isin(labs,edge[edge!=0])
        if group==1:
            H,W=dark.shape
            # Remove the enclosed empty black area inside the crescent.
            for c in range(1,n+1):
                if c in edge: continue
                yy,xx=np.where(labs==c)
                if len(xx)>150 and xx.min()>round(W*.04) and xx.max()<round(W*.23) and yy.max()<round(H*.45):
                    mask|=labs==c
        arr[mask,3]=0
    im=Image.fromarray(arr)
    # Locate the empty vertical gutters nearest each quarter boundary.
    counts=(arr[:,:,3]>32).sum(axis=0)
    w,h=im.size
    cuts=[0]
    for j in (1,2,3):
        mid=round(w*j/4);span=round(w*.025)
        candidates=range(mid-span,mid+span+1)
        cuts.append(min(candidates,key=lambda x:(counts[x],abs(x-mid))))
    cuts.append(w)
    for j in range(4):
        cake=im.crop((cuts[j],0,cuts[j+1],h))
        bounds=cake.getchannel("A").point(lambda x:255 if x>16 else 0).getbbox()
        if bounds is None: raise ValueError("Empty cake crop")
        cake=cake.crop(bounds)
        scale=min(880/cake.width,880/cake.height)
        cake=cake.resize((round(cake.width*scale),round(cake.height*scale)),Image.Resampling.LANCZOS)
        canvas=Image.new("RGB",(1000,1000),"white")
        canvas.paste(cake,((1000-cake.width)//2,(1000-cake.height)//2),cake)
        dest=pathlib.Path(f"assets/collections/baby-shower/individual-hd-{len(paths)+1:02}.webp")
        canvas=canvas.filter(ImageFilter.UnsharpMask(radius=1.0,percent=90,threshold=4))
        canvas.save(dest,"WEBP",lossless=True,method=6)
        paths.append(dest.as_posix())
        print(dest, cuts[j:j+2], bounds,flush=True)
assert len(paths)==8 and len(set(paths))==8
signature="assets/collections/baby-shower/white-v2-03.webp"
assert pathlib.Path(signature).is_file()
v.setdefault("groupPhotoArchive",{"images":v["images"][:],"names":v["names"][:]})
v["images"]=paths+[signature]
v["names"]=names+["Baby on the Way"]
v["credits"]={}
# Keep source mapping aligned so future photo workflows do not revert this gallery.
v["preWhiteBackgroundImages"]=paths+[ "assets/Occasion-original/baby-shower.png"]
p.write_text(s[:a]+json.dumps(d,ensure_ascii=False,separators=(",",":"))+s[b:],encoding="utf-8")
print("Nine individual Baby Shower designs published")
