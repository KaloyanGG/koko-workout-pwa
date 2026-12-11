from pathlib import Path
import shutil,json,base64,mimetypes
p=Path('dist');shutil.rmtree(p);(p/'server').mkdir(parents=True);(p/'.openai').mkdir();shutil.copy('.openai/hosting.json',p/'.openai/hosting.json')
a={}
for f in Path('public').iterdir():
 mime=mimetypes.guess_type(f.name)[0] or 'application/octet-stream'
 if f.suffix=='.js':mime='text/javascript'
 if f.suffix=='.webmanifest':mime='application/manifest+json'
 a['/'+f.name]=[mime,base64.b64encode(f.read_bytes()).decode()]
(p/'server/index.js').write_text('const ASSETS='+json.dumps(a)+';\n'+Path('worker/index.js').read_text())
