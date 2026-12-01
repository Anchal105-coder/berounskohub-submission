# W3C validation: run with  python evidence/tools/w3c-validate.py
# Uses the official online validators (needs internet).
import datetime
import glob
import json
import os
import time
import urllib.error
import urllib.request
import uuid

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'evidence', 'validator')
HTML_URL = 'https://validator.w3.org/nu/?out=json'
CSS_URL = 'https://jigsaw.w3.org/css-validator/validator'
AGENT = 'student-project-validator'


def post(url, body, content_type):
    request = urllib.request.Request(url, data=body, headers={'Content-Type': content_type, 'User-Agent': AGENT})
    for attempt in range(1, 6):
        try:
            with urllib.request.urlopen(request, timeout=90) as response:
                return json.loads(response.read().decode('utf-8'))
        except urllib.error.HTTPError as error:
            # 429: wait, then try again
            if error.code != 429 or attempt == 5:
                raise
            time.sleep(30 * attempt)


def check_html():
    lines = ['W3C Nu HTML Checker (' + HTML_URL.split('?')[0] + '), ' + str(datetime.date.today()), '']
    errors_total = 0
    warnings_total = 0
    for path in sorted(glob.glob(os.path.join(ROOT, 'src', '**', '*.html'), recursive=True)):
        result = post(HTML_URL, open(path, 'rb').read(), 'text/html; charset=utf-8')
        messages = result.get('messages', [])
        errors = [m for m in messages if m.get('type') in ('error', 'non-document-error')]
        warnings = [m for m in messages if m.get('subType') == 'warning']
        errors_total += len(errors)
        warnings_total += len(warnings)
        lines.append(f'{os.path.basename(path):24} errors {len(errors)}, warnings {len(warnings)}')
        for message in errors + warnings:
            lines.append(f'    line {message.get("lastLine")}: {message.get("message")}')
        time.sleep(4)
    lines += ['', f'TOTAL: {errors_total} errors, {warnings_total} warnings']
    return lines


def check_css():
    boundary = uuid.uuid4().hex
    css = open(os.path.join(ROOT, 'src', 'assets', 'css', 'style.css'), 'rb').read()
    parts = b''
    for name, value in [('profile', 'css3svg'), ('output', 'application/json'), ('warning', '1')]:
        parts += f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{value}\r\n'.encode()
    parts += (f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="style.css"\r\n'
              'Content-Type: text/css\r\n\r\n').encode() + css + f'\r\n--{boundary}--\r\n'.encode()
    result = post(CSS_URL, parts, 'multipart/form-data; boundary=' + boundary)['cssvalidation']
    errors = result.get('errors', [])
    lines = ['W3C CSS Validator (' + CSS_URL + '), profile CSS level 3 + SVG, ' + str(datetime.date.today()), '',
             f'style.css  valid: {result.get("validity")}, errors {result["result"]["errorcount"]}, '
             f'warnings {result["result"]["warningcount"]}']
    for error in errors:
        lines.append(f'    line {error.get("line")}: {error.get("context", "")} {error.get("message", "").strip()}')
    return lines


os.makedirs(OUT, exist_ok=True)
for name, check in [('html.txt', check_html), ('css.txt', check_css)]:
    report = '\n'.join(check()) + '\n'
    open(os.path.join(OUT, name), 'w', encoding='utf-8', newline='\n').write(report)
    print(report)
