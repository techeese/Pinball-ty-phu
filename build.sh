#!/usr/bin/env bash
# Inline the stylesheet and the script parts into one self-contained page: dist/index.html, copied to ./index.html.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dist
cat src/[0-9]*.js > dist/game.js
node --check dist/game.js
python3 - <<'EOF'
shell = open('src/shell.html', encoding='utf-8').read()
css = open('src/style.css', encoding='utf-8').read()
js = open('dist/game.js', encoding='utf-8').read()
assert '</script' not in js
out = shell.replace('/*__CSS__*/', css).replace('/*__JS__*/', js)
open('dist/index.html', 'w', encoding='utf-8').write(out)
print('built dist/index.html', len(out), 'bytes')
EOF
# index.html at the top of the repository is what GitHub Pages serves
cp dist/index.html index.html
