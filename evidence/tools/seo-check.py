# SEO check: run with  python evidence/tools/seo-check.py
import glob
import json
import re
from html.parser import HTMLParser
import os

# Work in src/
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
os.chdir(os.path.join(ROOT, 'src'))


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.lang = None
        self.title = ''
        self.in_title = False
        self.meta = {}
        self.canonical = None
        self.headings = []
        self.json_ld = []
        self.in_json_ld = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'html':
            self.lang = a.get('lang')
        if tag == 'title':
            self.in_title = True
        if tag == 'meta':
            key = a.get('name') or a.get('property')
            if key:
                self.meta[key] = a.get('content', '')
        if tag == 'link' and a.get('rel') == 'canonical':
            self.canonical = a.get('href')
        if re.fullmatch(r'h[1-6]', tag):
            self.headings.append(int(tag[1]))
        if tag == 'script' and a.get('type') == 'application/ld+json':
            self.in_json_ld = True

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        if tag == 'script':
            self.in_json_ld = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_json_ld:
            self.json_ld.append(data)


pages = sorted(p.replace(os.sep, '/') for p in glob.glob('**/*.html', recursive=True))
producers = {item['url'].lstrip('/'): item
             for item in json.loads(open('data/producers.json', encoding='utf-8').read())['items']}
results = []
titles = {}
descriptions = {}

for file in pages:
    page = Page()
    page.feed(open(file, encoding='utf-8').read())
    problems = []

    h1_count = page.headings.count(1)
    if h1_count != 1:
        problems.append('h1 count is ' + str(h1_count))
    for before, after in zip(page.headings, page.headings[1:]):
        if after > before + 1:
            problems.append('heading jumps from h' + str(before) + ' to h' + str(after))
            break
    if not page.lang:
        problems.append('no lang attribute')
    if not (page.canonical or '').startswith('https://www.berounskohub.cz/'):
        problems.append('canonical missing or not on the production domain')
    for tag in ['og:title', 'og:description', 'og:url', 'og:image', 'og:type']:
        if tag not in page.meta:
            problems.append('missing ' + tag)
    if not page.meta.get('description'):
        problems.append('missing meta description')
    for block in page.json_ld:
        try:
            json.loads(block)
        except ValueError:
            problems.append('JSON-LD is not valid JSON')

    # Profile search data must match producers.json
    producer = producers.get(file)
    if producer:
        business = [data for data in map(json.loads, page.json_ld) if data.get('@type') == 'LocalBusiness']
        address = producer['address']
        expected = {'name': producer['name'], 'description': producer['profile']['about'],
                    'telephone': producer['phone'], 'email': producer['email'],
                    'address': (address['street'], address['postcode'], address['town']),
                    'geo': (producer['geo']['lat'], producer['geo']['lng'])}
        if len(business) != 1:
            problems.append('no LocalBusiness JSON-LD')
        else:
            found = dict(business[0])
            found['address'] = tuple(found['address'].get(k) for k in ('streetAddress', 'postalCode', 'addressLocality'))
            found['geo'] = (found['geo'].get('latitude'), found['geo'].get('longitude'))
            problems += ['JSON-LD ' + key + ' differs from producers.json'
                         for key, value in expected.items() if found.get(key) != value]

    titles.setdefault(page.title.strip(), []).append(file)
    descriptions.setdefault(page.meta.get('description', ''), []).append(file)
    results.append((file, page.lang, page.title.strip(), len(page.json_ld), problems))

for text, files in list(titles.items()) + list(descriptions.items()):
    if len(files) > 1:
        for row in results:
            if row[0] in files:
                row[4].append('title or description is shared with ' + ', '.join(f for f in files if f != row[0]))

sitemap = open('sitemap.xml', encoding='utf-8').read()
robots = open('robots.txt', encoding='utf-8').read()

print('SEO check of', len(pages), 'pages')
for file, lang, title, ld, problems in results:
    in_sitemap = 'yes' if file in sitemap or (file == 'index.html' and 'berounskohub.cz/<' in sitemap) else 'no'
    status = 'OK' if not problems else 'PROBLEMS: ' + '; '.join(problems)
    print(f'{file:40} lang={lang}  JSON-LD blocks={ld}  in sitemap={in_sitemap}  {status}')
print('robots.txt has a Sitemap line:', 'Sitemap:' in robots)
