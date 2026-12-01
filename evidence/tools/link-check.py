# Link check: run with  python evidence/tools/link-check.py
# Every internal address must exist, same letter case.
import glob
import json
import os
import re

# Work in src/
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
os.chdir(os.path.join(ROOT, 'src'))
SITE = 'https://www.berounskohub.cz'


def read(path):
    return open(path, encoding='utf-8').read()


files = {p.replace(os.sep, '/') for p in glob.glob('**/*', recursive=True) if os.path.isfile(p)}
pages = sorted(f for f in files if f.endswith('.html'))
ids = {page: set(re.findall(r'\sid="([^"]+)"', read(page))) for page in pages}

# Cards that scripts build from data get these ids
ids['pages/events.html'] |= {event['id'] for event in json.loads(read('data/events.json'))['items']}

addresses = []  # (file it is written in, address)
for page in pages:
    html = read(page)
    addresses += [(page, a) for a in re.findall(r'\s(?:href|src)="([^"]*)"', html)]
    for srcset in re.findall(r'\s(?:srcset|imagesrcset)="([^"]*)"', html):
        addresses += [(page, entry.split()[0]) for entry in srcset.split(',')]
    addresses += [(page, a) for a in re.findall(re.escape(SITE) + r'[^"\s<]*', html)]


def walk(path, node, key=''):
    if isinstance(node, dict):
        for name, value in node.items():
            walk(path, value, name)
    elif isinstance(node, list):
        for value in node:
            walk(path, value, key)
    elif isinstance(node, str):
        if key == 'srcset':
            addresses.extend((path, entry.split()[0]) for entry in node.split(','))
        elif key in ('url', 'src', 'image') and node:
            addresses.append((path, node))


for path in sorted(f for f in files if f.startswith('data/') and f.endswith('.json')):
    walk(path, json.loads(read(path)))

addresses += [('sitemap.xml', a) for a in re.findall(r'<loc>([^<]*)</loc>', read('sitemap.xml'))]
manifest = json.loads(read('manifest.webmanifest'))
addresses += [('manifest.webmanifest', a) for a in [manifest['start_url']] + [i['src'] for i in manifest['icons']]]
for script in sorted(f for f in files if f.startswith('assets/js/')):
    # also the later entries of a srcset written in a script, after ", "
    pattern = r"(?:'|, )(/(?:pages|assets|data)/[^'#?\s,]+\.[a-z0-9]+)"
    addresses += [(script, a) for a in re.findall(pattern, read(script))]
for address in re.findall(r'url\("([^"]+)"\)', read('assets/css/style.css')):
    if not address.startswith('data:'):
        addresses.append(('assets/css/style.css', os.path.normpath('/assets/css/' + address).replace(os.sep, '/')))

problems = []
checked = 0
for source, address in addresses:
    full_url = address.startswith(SITE)
    if full_url:
        address = address[len(SITE):] or '/'
    if not address or re.match(r'(https?:|mailto:|tel:|data:)', address):
        continue
    if address.startswith('#'):
        if source in ids and address[1:] and address[1:] not in ids[source]:
            problems.append(source + ': no element with the id ' + address)
        continue
    checked += 1
    if source in ids and not address.startswith('/'):
        # relative to the folder of the page
        folder = os.path.dirname(source)
        path_part, mark, rest = address.partition('#')
        path_part, question, query = path_part.partition('?')
        if path_part:
            address = '/' + os.path.normpath(os.path.join(folder, path_part)).replace(os.sep, '/') + question + query + mark + rest
        else:
            address = '/' + source + question + query + mark + rest
    elif source in ids and not full_url and not address.startswith('/api/'):
        # an address from the site root would not work by double-click
        problems.append(source + ': ' + address + ' is not relative')
        continue
    elif not address.startswith('/'):
        problems.append(source + ': ' + address + ' does not start at the site root')
        continue
    target, _, fragment = address.partition('#')
    target = target.split('?')[0].lstrip('/') or 'index.html'
    # Form endpoints belong to the future server
    if target.startswith('api/'):
        continue
    if target not in files:
        problems.append(source + ': missing file ' + address)
    elif fragment and target in ids and fragment not in ids[target]:
        problems.append(source + ': no element with the id ' + address)

print('Link check:', len(pages), 'pages,', checked, 'internal addresses')
print('Problems:', len(set(problems)))
for problem in sorted(set(problems)):
    print('  ' + problem)
