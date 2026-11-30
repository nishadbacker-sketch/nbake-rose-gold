"""Import only the 24 original product images from the approved Google Sites page."""
import io, json, pathlib, hashlib
from urllib.parse import urlparse
from PIL import Image, ImageOps
from playwright.sync_api import sync_playwright

SOURCE = "https://sites.google.com/view/n-bake/home/girls?authuser=0"
pagefile = pathlib.Path("collection.html")
text = pagefile.read_text(encoding="utf-8")
a = text.index("const data=") + len("const data=")
b = text.index(";const key=", a)
data = json.loads(text[a:b])
names = ["Pastel Unicorn","Balloon Unicorn","Rainbow Unicorn","Ombre Drip Unicorn","Mermaid Unicorn","Glitter Unicorn","Lavender Barbie","Rainbow Barbie","Red Couture Barbie","Floral Barbie","Belle Barbie","Elegance Barbie"] + [f"{kind} Cake {i:02}" for kind in ("Butterfly","Frozen","Rainbow") for i in range(1,5)]

def validated(raw):
    with Image.open(io.BytesIO(raw)) as src:
        im = ImageOps.exif_transpose(src).convert("RGB")
        if min(im.size) < 180:
            raise ValueError("image too small")
        im.thumbnail((1000,1000))
        output = io.BytesIO()
        im.save(output, "WEBP", quality=90, method=6)
        return output.getvalue()

def allowed(url):
    u = urlparse(url)
    return u.scheme == "https" and (u.hostname == "sites.google.com" or (u.hostname or "").endswith(".googleusercontent.com")) and u.path.startswith("/sitesv-images-rt/")

blobs = []
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width":1440,"height":1000},device_scale_factor=2)
    page = context.new_page()
    page.goto(SOURCE,wait_until="domcontentloaded",timeout=90000)
    page.wait_for_selector("img.CENy8b",timeout=45000)
    imgs=page.locator("img.CENy8b")
    if imgs.count()!=24:
        raise RuntimeError(f"Expected exactly 24 product images, found {imgs.count()}")
    for i in range(24):
        item=imgs.nth(i)
        item.scroll_into_view_if_needed(timeout=15000)
        page.wait_for_timeout(350)
        url=item.evaluate("(im)=>im.currentSrc || im.src")
        if not allowed(url):
            raise RuntimeError(f"Unexpected product image origin at {i+1}")
        try:
            response=context.request.get(url,headers={"Referer":SOURCE},timeout=25000)
            if not response.ok:
                raise RuntimeError(f"HTTP {response.status}")
            blob=validated(response.body())
        except Exception:
            # Recover the actual displayed original photo, not an invented substitute.
            item.evaluate("(im)=>{im.loading='eager'}")
            page.wait_for_function("(im)=>im.complete && im.naturalWidth>=180",arg=item.element_handle(),timeout=20000)
            blob=validated(item.screenshot(timeout=20000,animations="disabled"))
        blobs.append(blob)
        print(f"Verified original image {i+1}/24 ({len(blob)} bytes)",flush=True)
    browser.close()
if len(blobs)!=24 or len(set(map(lambda x:hashlib.sha256(x).digest(),blobs)))!=24:
    raise RuntimeError("Incomplete or duplicate photos; no catalogue changes")
folder=pathlib.Path("assets/collections/girls")
folder.mkdir(parents=True,exist_ok=True)
files=[]
for i,blob in enumerate(blobs,1):
    file=folder/f"original-{i:02}.webp"
    file.write_bytes(blob)
    files.append(file.as_posix())
girls=data["girls"]
girls["images"]=files
girls["names"]=names
girls["source"]=SOURCE
girls["credits"]={}
pagefile.write_text(text[:a]+json.dumps(data,ensure_ascii=False,separators=(",",":"))+text[b:],encoding="utf-8")
print("Saved 24 verified original Girls Cakes locally.")
