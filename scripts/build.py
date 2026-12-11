import base64
import json
import mimetypes
import shutil
from pathlib import Path


p = Path('dist')
shutil.rmtree(p)
(p / 'server').mkdir(parents=True)
(p / '.openai').mkdir()
shutil.copy('.openai/hosting.json', p / '.openai/hosting.json')

assets = {}
for file in Path('public').iterdir():
    mime = mimetypes.guess_type(file.name)[0] or 'application/octet-stream'
    if file.suffix == '.js':
        mime = 'text/javascript'
    if file.suffix == '.webmanifest':
        mime = 'application/manifest+json'
    assets['/' + file.name] = [
        mime,
        base64.b64encode(file.read_bytes()).decode(),
    ]

(p / 'server/index.js').write_text(
    'const ASSETS=' + json.dumps(assets) + ';\n'
    + Path('worker/index.js').read_text()
)
