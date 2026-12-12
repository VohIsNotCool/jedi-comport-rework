#!/usr/bin/env python3
"""Build dist/index.html: one self-contained file that runs the whole prototype offline.

Usage:  python3 build/build.py

Reads the Design Component pages in src/*.dc.html, swaps each /_blob/<id>
asset reference for the matching image in assets/, and bundles everything with
React (build/vendor/react.bundle.js) and the small page runtime (build/runtime.js).
"""
import base64, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, ASSETS, OUT = (os.path.join(ROOT, d) for d in ('src', 'assets', 'dist'))

# Asset ids used by the canvas (the /_blob/<id> references in src) -> files in assets/.
ASSET_FILES = {
    '373b8499e7473b429868e25ee68eafe0': 'jedi-bg-sunrise.jpg',
    'c5ff1fc96dc12848c6261247b0789d54': 'jedi-header-holonet.jpg',
    'a31c230feba070ad1433cbea9c6247d8': 'jedi-header-comport.jpg',
    '5e9c48817c3c7f2d7fabf3f9e0e6ec2a': 'jedi-holonet-logo.png',
}
# Pages in the local build's page switcher (component file name, label). Other
# components (AccountBar, PostBody, NewsArticle, GalaxyMap, ComportTabs) are
# bundled because pages import them.
PAGES = [('Datapad', 'HoloNet · Home'), ('Temple', 'HoloNet · Temple'), ('Archives', 'HoloNet · Archives'),
         ('Residents', 'HoloNet · Residents'), ('Data', 'HoloNet · Data'), ('About', 'HoloNet · About'),
         ('DatapadComport', 'Comport · Board index'), ('ClassLedger', 'Comport · Classes & XP'),
         ('Journals', 'Comport · Journals'), ('Applications', 'Comport · Applications'), ('Composer', 'Comport · Post composer')]
# Earlier first-draft boards kept in src/ for reference, not bundled.
SKIP = {'Main', 'Comport'}


def data_uri(asset_id):
    name = ASSET_FILES[asset_id]
    mime = 'image/png' if name.endswith('.png') else 'image/jpeg'
    with open(os.path.join(ASSETS, name), 'rb') as f:
        return 'data:%s;base64,%s' % (mime, base64.b64encode(f.read()).decode())


def localise(text):
    # CSS backgrounds use shared custom properties (each image is embedded once);
    # <img src> needs a real data URI.
    text = re.sub(r'url\(/_blob/([0-9a-f]{32})\)', r'var(--asset-\1)', text)
    return re.sub(r'/_blob/([0-9a-f]{32})', lambda m: data_uri(m.group(1)), text)


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def component(name):
    s = read(os.path.join(SRC, name + '.dc.html'))
    title = re.search(r'<title>(.*?)</title>', s, re.S).group(1)
    tpl = s[s.index('<x-dc>') + len('<x-dc>'):s.index('</x-dc>')]
    helmet = s[s.index('<helmet>'):s.index('</helmet>')]
    styles = re.findall(r'<style>(.*?)</style>', helmet, re.S)
    script = re.search(r'<script type="text/x-dc" data-dc-script[^>]*>(.*)</script>', s, re.S).group(1)
    return {'title': title, 'tpl': localise(tpl), 'script': script, 'css': localise(styles[0] if styles else '')}


def main():
    names = sorted(f[:-len('.dc.html')] for f in os.listdir(SRC) if f.endswith('.dc.html'))
    files = {n: component(n) for n in names if n not in SKIP}
    css_vars = ''.join('--asset-%s:url(%s);' % (i, data_uri(i)) for i in ASSET_FILES if not ASSET_FILES[i].endswith('.png'))
    head = read(os.path.join(ROOT, 'build', 'head.html')).replace('/*ASSET_VARS*/', css_vars)
    js = lambda s: s.replace('</', '<\\/')
    out = (head
           + '<script>' + read(os.path.join(ROOT, 'build', 'vendor', 'react.bundle.js')) + '</script>\n'
           + '<script>window.__DC_FILES = ' + js(json.dumps(files, ensure_ascii=False)) + ';\nwindow.__DC_PAGES = ' + json.dumps([list(p) for p in PAGES], ensure_ascii=False) + ';</script>\n'
           + '</head>\n<body>\n<div id="root"></div>\n'
           + '<script>' + read(os.path.join(ROOT, 'build', 'runtime.js')) + '</script>\n</body>\n</html>\n')
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(out)
    print('dist/index.html: %d pages, %d components, %.1f MB' % (len(PAGES), len(files), len(out) / 1e6))


if __name__ == '__main__':
    main()
