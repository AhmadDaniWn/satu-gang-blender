import gzip,json,sys,pathlib
from PIL import Image,ImageOps
d,r,o=map(pathlib.Path,sys.argv[1:4]); o.mkdir(exist_ok=True)
for p in sorted(r.glob('*.png')):
    a=Image.open(p).convert("RGBA").resize((1080,1920),Image.LANCZOS); m=json.load(gzip.open(d/f'{p.stem}.json.gz','rt'))
    if m['layar']=='cctv': a=ImageOps.grayscale(a).convert('RGBA')
    a.alpha_composite(Image.open(d/p.name).convert('RGBA')); a.convert('RGB').save(o/f'{p.stem}.jpg',quality=95)
