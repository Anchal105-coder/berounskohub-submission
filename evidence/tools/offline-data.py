# Run after changing src/data/*.json:  python evidence/tools/offline-data.py
# Writes src/data/offline.js, the data copy used when a page is opened by double-click.
import glob
import json
import os

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'data')


def read_all():
    data = {}
    for path in sorted(glob.glob(os.path.join(DATA, '*.json'))):
        name = os.path.splitext(os.path.basename(path))[0]
        with open(path, encoding='utf-8') as file:
            data[name] = json.load(file)
    return data


def main():
    text = json.dumps(read_all(), ensure_ascii=False, separators=(',', ':'))
    output = os.path.join(DATA, 'offline.js')
    with open(output, 'w', encoding='utf-8', newline='\n') as file:
        file.write('// Copy of the JSON files, made by evidence/tools/offline-data.py\n')
        file.write('window.BEROUNSKO_DATA = ' + text + ';\n')
    print('written', os.path.getsize(output), 'bytes')


main()
