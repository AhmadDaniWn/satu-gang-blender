import base64,gzip,json,pathlib,sys
from playwright.sync_api import sync_playwright
def b64(u): return base64.b64decode(u.split(',')[1])
frames=[int(x) for x in sys.argv[1].split(',')]; d=pathlib.Path(sys.argv[2]); (d/'muka').mkdir(parents=True,exist_ok=True)
cfg=json.load(open('cerita.json',encoding='utf-8'))
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=br.new_page(); pg.add_init_script('window.SS=0.25'); err=[]; pg.on('pageerror',lambda e:err.append(str(e)))
    pg.goto(pathlib.Path('eng/style3d.html').resolve().as_uri()); pg.evaluate("document.fonts.load('100px Os').then(()=>1)"); pg.evaluate("c=>setup(c)",cfg)
    for f in frames:
        r=pg.evaluate(f"ekspor({f})")
        for k,v in r.pop('muka').items(): (d/'muka'/f'{k}.png').write_bytes(b64(v))
        (d/f'{f:05d}.png').write_bytes(b64(r.pop('atas')))
        with gzip.open(d/f'{f:05d}.json.gz','wt') as o: json.dump(r,o)
    br.close()
if err: sys.exit('\n'.join(err[:3]))
