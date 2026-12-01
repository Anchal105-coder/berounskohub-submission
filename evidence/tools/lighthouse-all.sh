#!/usr/bin/env bash
# Lighthouse report for every page.
# Mobile preset, local server.
# Turn off ad blockers and close heavy programs.
#
# 1. In one terminal, in the project root:  python server/serve.py
# 2. In a second terminal:  bash evidence/tools/lighthouse-all.sh
# Needs Node.js and Google Chrome. Reports are saved in evidence/lighthouse/.

PAGES="index pages/index-cs pages/products pages/producer pages/producers/producer-farma pages/producers/producer-cellar pages/producers/producer-bakery pages/producers/producer-ceramics
pages/producers/producer-vineyard pages/producers/producer-statek pages/producers/producer-keramika pages/producers/producer-hostim pages/events pages/contact-about pages/register pages/plan pages/privacy 404"

mkdir -p evidence/lighthouse

for page in $PAGES; do
  echo "Lighthouse: $page.html"
  npx --yes lighthouse "http://127.0.0.1:8000/$page.html" \
    --output html \
    --output-path "evidence/lighthouse/${page##*/}-mobile.html" \
    --chrome-flags="--headless=new" \
    --quiet
done

echo "Done. Open the reports in evidence/lighthouse/"
