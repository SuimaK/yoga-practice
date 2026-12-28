import json
from pathlib import Path
from html.parser import HTMLParser
import jsonschema
root=Path(__file__).resolve().parents[1]
for name in ['mars-archive','gym-pack','yoga-pack']:
 schema=json.loads((root/'assets'/f'{name}.schema.json').read_text());jsonschema.Draft202012Validator.check_schema(schema)
class Resources(HTMLParser):
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  for key in ['src','href']:
   value=a.get(key,'').split('?')[0]
   if value and not value.startswith(('http:','https:','#','data:')):assert (root/'dist'/value).is_file(),value
Resources().feed((root/'dist/index.html').read_text())
assert not (root/'dist/program.pdf').exists()
assert not (root/'dist/routines').exists()
assert not (root/'assets/catalog.json').exists()
assert not (root/'assets/legacy-steps-v5.json').exists()
print('PASS: archive/content JSON schemas, static entrypoint and absence of bundled personal programs/PDF/illustrations.')
