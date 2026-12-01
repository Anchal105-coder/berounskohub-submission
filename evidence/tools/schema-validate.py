# Structured data check: run with  python evidence/tools/schema-validate.py
# Sends only the JSON-LD blocks to
# https://validator.schema.org (needs internet).
import datetime
import glob
import json
import os
import re
import time
import urllib.parse
import urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
URL = 'https://validator.schema.org/validate'
BLOCK = re.compile(r'<script type="application/ld\+json">.*?</script>', re.S)


def validate(snippet):
    data = urllib.parse.urlencode({'html': snippet}).encode('utf-8')
    request = urllib.request.Request(URL, data=data, headers={'User-Agent': 'student-project-validator'})
    with urllib.request.urlopen(request, timeout=60) as response:
        text = response.read().decode('utf-8')
    return json.loads(text[text.index('{'):])  # the answer starts with a short guard before the JSON


def issues(node, found):
    """Collects every error or warning that the validator attached to an item."""
    if isinstance(node, dict):
        if node.get('errorType'):
            found.append(('error' if node.get('isSevere') else 'warning') + ' ' + node['errorType'] + ' ' +
                         ' '.join(str(a) for a in node.get('args', [])))
        for value in node.values():
            issues(value, found)
    elif isinstance(node, list):
        for value in node:
            issues(value, found)


def main():
    pages = sorted(glob.glob(os.path.join(ROOT, 'src', '**', '*.html'), recursive=True))
    lines = ['Schema Markup Validator (' + URL + '), ' + str(datetime.date.today()),
             'Only the JSON-LD blocks of each page were sent.', '']
    totals = [0, 0, 0]
    for path in pages:
        blocks = BLOCK.findall(open(path, encoding='utf-8').read())
        name = os.path.relpath(path, os.path.join(ROOT, 'src')).replace(os.sep, '/')
        if not blocks:
            lines.append(f'{name:42} no JSON-LD')
            continue
        result = validate('<!DOCTYPE html><html><head>' + ''.join(blocks) + '</head><body></body></html>')
        errors, warnings = result.get('totalNumErrors', 0), result.get('totalNumWarnings', 0)
        found_objects = result.get('numObjects', 0)
        totals = [totals[0] + errors, totals[1] + warnings, totals[2] + found_objects]
        lines.append(f'{name:42} items {found_objects}, errors {errors}, warnings {warnings}')
        found = []
        issues(result.get('tripleGroups', []), found)
        found += ['parsing error ' + json.dumps(e)[:200] for e in result.get('errors', [])]
        lines += ['    ' + item for item in sorted(set(found))]
        time.sleep(1.5)
    lines += ['', f'TOTAL: {totals[2]} items, {totals[0]} errors, {totals[1]} warnings']
    report = '\n'.join(lines) + '\n'
    out = os.path.join(ROOT, 'evidence', 'validator', 'schema.txt')
    open(out, 'w', encoding='utf-8', newline='\n').write(report)
    print(report)


main()
