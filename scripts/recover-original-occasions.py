"""Archive original N BAKE occasion photography and append missing designs.
Existing gallery entries and credits remain in place. No synthetic images.
"""
import io, json, hashlib, pathlib
from urllib.parse import urlparse
from PIL import Image, ImageOps
import imagehash
from playwright.sync_api import sync_playwright

ROOT = "https://sites.google.com/view/n-bake/"
SOURCES = {
    "for-her": ("home/her",17), "for-him": ("home/him",6),
    "boys": ("home/boys",14), "girls": ("home/girls",24),
    "birthday": ("birthday",24), "baby-shower": ("home/baby-shower",2),
    "wedding": ("wedding",0), "engagement": ("wedding/engagement",16),
    "anniversary": ("wedding/anniversary",8), "special-events": ("events",6),
}
pagefile=pathlib.Path("collection.html")
html=pagefile.read_text(encoding="utf-8")
a=html.index("const data=")+len("const data=")
b=html.index(";const key=",a)
data=json.loads(html[a:b])
archive=pathlib.Path("assets/original-catalogue/occasions")
archive.mkdir(parents=True,exist_ok=True)

def decode(raw):
    with Image.open(io.BytesIO(raw)) as src:
        im=ImageOps.exif_transpose(src).convert("RGB")
    if min(im.size)<180: raise ValueError("Photo too small")
    return im

def hashes(im):
    # Multiple hashes make near-duplicate decisions deliberately conservative.
    return (imagehash.phash(im),imagehash.dhash(im),imagehash.colorhash(im))

def similar(x,y):
    return x[0]-y[0]<=4 and x[1]-y[1]<=4 and x[2]-y[2]<=3

def approved(url):
    u=urlparse(url)
    return u.scheme=="https" and (u.hostname=="sites.google.com" or (u.hostname or "").endswith(".googleusercontent.com")) and "/sitesv-images-rt/" in u.path

def save_webp(im,path):
    im=im.copy()
    im.thumbnail((1200,1200))
    path.parent.mkdir(parents=True,exist_ok=True)
    im.save(path,"WEBP",quality=91,method=6)

reports={}
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    context=browser.new_context(viewport={"width":1440,"height":1000},device_scale_factor=2)
    for key,(route,expected) in SOURCES.items():
        v=data[key]
        source=ROOT+route
        report={"source":source,"expected":expected,"before":len(v["images"]),"matched":0,"added":0,"unavailable":[],"photos":[]}
        reports[key]=report
        if expected==0:
            print(key,"no original product photos",flush=True)
            continue
        known=[]
        for path in v["images"]:
            if pathlib.Path(path).is_file():
                with Image.open(path) as image:
                    known.append((path,hashes(ImageOps.exif_transpose(image).convert("RGB"))))
        page=context.new_page()
        try:
            page.goto(source,wait_until="domcontentloaded",timeout=90000)
            page.wait_for_selector("img.CENy8b",timeout=45000)
            imgs=page.locator("img.CENy8b")
            count=imgs.count()
            if count!=expected:
                raise RuntimeError(f"Expected {expected}, found {count}; review changed source before import")
            for i in range(count):
                try:
                    item=imgs.nth(i)
                    item.scroll_into_view_if_needed(timeout=15000)
                    item.evaluate("(im)=>{im.loading='eager'}")
                    url=item.evaluate("(im)=>im.currentSrc || im.src")
                    if not approved(url): raise RuntimeError("Unexpected image origin")
                    method="download"
                    try:
                        response=context.request.get(url,headers={"Referer":source},timeout=25000)
                        if not response.ok: raise RuntimeError(f"HTTP {response.status}")
                        raw=response.body()
                        im=decode(raw)
                        # Store exact downloaded bytes, keeping original quality.
                        fmt=Image.open(io.BytesIO(raw)).format
                        ext={"JPEG":"jpg","PNG":"png","WEBP":"webp","GIF":"gif","AVIF":"avif"}.get(fmt)
                        if not ext: raise ValueError(f"Unsupported original format {fmt}")
                    except Exception:
                        page.wait_for_function("(im)=>im.complete && im.naturalWidth>=180",arg=item.element_handle(),timeout=20000)
                        raw=item.screenshot(timeout=20000,animations="disabled")
                        im=decode(raw)
                        ext="png"
                        method="rendered-source-capture"
                    path=archive/key/f"photo-{i+1:02}.{ext}"
                    path.parent.mkdir(parents=True,exist_ok=True)
                    path.write_bytes(raw)
                    h=hashes(im)
                    match=next((existing for existing,eh in known if similar(h,eh)),None)
                    # Girls already has verified source-ordered originals. Avoid duplicate
                    # entries if source capture/crop differs from earlier recovery.
                    if key=="girls" and len(v["images"])==24 and all(x.startswith("assets/collections/girls/original-") for x in v["images"]):
                        match=v["images"][i]
                    if match:
                        report["matched"]+=1
                    else:
                        local=pathlib.Path("assets/collections")/key/f"recovered-original-{i+1:02}.webp"
                        save_webp(im,local)
                        match=local.as_posix()
                        v["images"].append(match)
                        v["names"].append(f"Original {v['name'].replace('’','')} Design {i+1:02}")
                        known.append((match,h))
                        report["added"]+=1
                    report["photos"].append({"source_index":i+1,"archive":path.as_posix(),"gallery":match,"method":method,"sha256":hashlib.sha256(raw).hexdigest(),"width":im.width,"height":im.height})
                    print(key,i+1,"of",count,method,flush=True)
                except Exception as exc:
                    report["unavailable"].append({"index":i+1,"error":str(exc)[:300]})
        except Exception as exc:
            report["unavailable"].append({"page_error":str(exc)[:300]})
        finally:
            page.close()
        report["after"]=len(v["images"])
    browser.close()
pagefile.write_text(html[:a]+json.dumps(data,ensure_ascii=False,separators=(",",":"))+html[b:],encoding="utf-8")
report_path=archive/"recovery-report.json"
report_path.write_text(json.dumps(reports,ensure_ascii=False,indent=2),encoding="utf-8")
summary={k:{field:v.get(field,0) for field in ("expected","matched","added","before","after")} | {"archived":len(v["photos"]),"unavailable":v["unavailable"]} for k,v in reports.items()}
print(json.dumps(summary,ensure_ascii=False,indent=2),flush=True)
