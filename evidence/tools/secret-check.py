# Secret check: run with  python evidence/tools/secret-check.py
import glob
import re
import os

# Work in the project root
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
os.chdir(ROOT)

PATTERNS = {
    'Google API key': r'AIza[0-9A-Za-z_\-]{30,}',
    'Google AI Studio key': r'AQ\.[0-9A-Za-z_\-]{20,}',
    'OpenAI or Anthropic key': r'sk-[0-9A-Za-z_\-]{20,}',
    'Key in code': r'(api[_-]?key|apikey|secret|password)\s*[:=]\s*[\'"][^\'"]{8,}[\'"]',
    'Private key': r'-----BEGIN [A-Z ]*PRIVATE KEY-----',
    'Gemini key setting': r'GEMINI_API_KEY[ \t]*=[ \t]*[^\s\'"<>$%()]{8,}',
}

files = []
for pattern in ['*.md', 'design/*.md', 'src/**/*.html', 'src/*.txt', 'src/*.xml', 'src/.htaccess', 'src/*.webmanifest', 'src/assets/js/*.js', 'src/assets/css/*.css', 'src/data/*.json', 'evidence/tools/*.py', 'server/*.py', 'evidence/tools/*.js', '.env', '.env.*']:
    files += glob.glob(pattern, recursive=True)

found = 0
for file in sorted(set(files)):
    text = open(file, encoding='utf-8', errors='ignore').read()
    for name, pattern in PATTERNS.items():
        for match in re.finditer(pattern, text, re.IGNORECASE):
            line = text.count('\n', 0, match.start()) + 1
            print(f'{file}:{line}  {name}: {match.group(0)[:12]}...')
            found += 1

print('Files checked:', len(set(files)))
print('Possible secrets found:', found)
