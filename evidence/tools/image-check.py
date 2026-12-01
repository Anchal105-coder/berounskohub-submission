# Image check: run with  python evidence/tools/image-check.py
# Checks page images and photos in data/*.json,
# and reports unused image files.
import glob
import json
import os
import re

# Work in src/
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
os.chdir(os.path.join(ROOT, 'src'))

pages = sorted(p.replace(os.sep, '/') for p in glob.glob('**/*.html', recursive=True))
used_files = set()
problems = []
count = 0

for page in pages:
    html = open(page, encoding='utf-8').read()
    for tag in re.findall(r'<img\b[^>]*>', html):
        count += 1
        src = re.search(r'\ssrc="([^"]*)"', tag)
        src = src.group(1) if src else ''
        if not re.search(r'\swidth="\d+"', tag) or not re.search(r'\sheight="\d+"', tag):
            problems.append(page + ': ' + src + ' has no width or height')
        if not re.search(r'\salt="', tag):
            problems.append(page + ': ' + src + ' has no alt attribute')
        if src.endswith(('.jpg', '.jpeg', '.png')):
            problems.append(page + ': ' + src + ' is not WebP, AVIF or SVG')
        if src.endswith('.webp') and 'srcset=' not in tag:
            problems.append(page + ': ' + src + ' has no srcset')


def photos(node, name=''):
    if isinstance(node, dict):
        if 'src' in node:
            yield name, node
        for key, value in node.items():
            yield from photos(value, key)
    elif isinstance(node, list):
        for value in node:
            yield from photos(value, name)


data_count = 0
for path in sorted(glob.glob('data/*.json')):
    for name, photo in photos(json.load(open(path, encoding='utf-8'))):
        data_count += 1
        where = path.replace(os.sep, '/') + ': ' + photo['src']
        missing = [key for key in ('srcset', 'width', 'height') if not photo.get(key)]
        if missing:
            problems.append(where + ' has no ' + ', '.join(missing))
        if not photo['src'].endswith(('.webp', '.avif', '.svg')):
            problems.append(where + ' is not WebP, AVIF or SVG')

# All text of the site
sources = pages + glob.glob('assets/css/*.css') + glob.glob('data/*.json') + glob.glob('assets/js/*.js') + ['manifest.webmanifest']
all_text = ''.join(open(f, encoding='utf-8').read() for f in sources)
# Image names include the subfolder, e.g. "wine/red-grapes-480.webp"
images = {os.path.relpath(f, 'assets/img').replace(os.sep, '/')
          for f in glob.glob('assets/img/**/*', recursive=True) if os.path.isfile(f)}
for name in images:
    if 'img/' + name in all_text:
        used_files.add(name)

unused = sorted(images - used_files)
problems += ['assets/img/' + name + ' is not used' for name in unused]
lazy = sum(len(re.findall(r'<img\b[^>]*loading="lazy"', open(p, encoding='utf-8').read())) for p in pages)

print('Pages:', len(pages), ' <img> tags:', count, ' with loading="lazy":', lazy, ' photos in data/*.json:', data_count)
print('Problems:', len(problems))
for p in problems:
    print('  ' + p)
