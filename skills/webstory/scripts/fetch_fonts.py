#!/usr/bin/env python3
"""Self-host Google Fonts: download the woff2 files and write fonts.css that points at them.

  python3 fetch_fonts.py <outdir> "<family spec>" ["<family spec>" ...] [--glyphs "<family spec>=<characters>"] [--subsets latin,latin-ext]

A family spec is what follows `family=` in a Google Fonts css2 URL, spaces allowed:
  "Anton"
  "DM Mono:wght@400;500"
  "Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600"

--glyphs fetches ONE small file holding only the characters you list. Use it for kanji, kana or any
script where the full font is megabytes:  --glyphs "Shippori Mincho B1:wght@800=伊賀越え本能寺"
Re-run with the complete character list whenever you add a character to the page.

Only the subsets you ask for are kept (default latin + latin-ext, which covers macrons like ō and ū).
Link the result with <link rel="stylesheet" href="fonts/fonts.css">.
"""
import os, re, sys, urllib.parse, urllib.request

UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'


def get(url, binary=False):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    data = urllib.request.urlopen(req, timeout=40).read()
    return data if binary else data.decode()


def slug(spec):
    return re.sub(r'[^A-Za-z0-9]', '', spec.split(':')[0])


def fetch(spec, outdir, subsets, text=None):
    q = 'family=' + urllib.parse.quote(spec, safe=':@;,.') .replace('%20', '+') + '&display=swap'
    if text:
        q += '&text=' + urllib.parse.quote(text)
    css = get('https://fonts.googleapis.com/css2?' + q)
    blocks = re.findall(r'(?:/\*\s*([\w\-\[\]]+)\s*\*/\s*)?(@font-face\s*\{[^}]+\})', css)
    out = []
    for sub, blk in blocks:
        if not text and sub and sub not in subsets:
            continue
        m = re.search(r'url\((https://[^)]+)\)', blk)
        style = re.search(r'font-style:\s*(\w+)', blk).group(1)
        weight = re.search(r'font-weight:\s*([\d ]+)', blk).group(1).strip().replace(' ', '-')
        name = f"{slug(spec)}-{'glyphs' if text else (sub or 'all')}-{style}-{weight}.woff2"
        with open(os.path.join(outdir, name), 'wb') as f:
            f.write(get(m.group(1), True))
        out.append(blk.replace(m.group(1), name))
    return out


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    outdir, rest = argv[0], argv[1:]
    subsets, specs, glyphs = ['latin', 'latin-ext'], [], []
    i = 0
    while i < len(rest):
        a = rest[i]
        if a == '--glyphs':
            spec, _, chars = rest[i + 1].partition('=')
            glyphs.append((spec, chars)); i += 2
        elif a == '--subsets':
            subsets = rest[i + 1].split(','); i += 2
        else:
            specs.append(a); i += 1
    os.makedirs(outdir, exist_ok=True)
    blocks = []
    for s in specs:
        got = fetch(s, outdir, subsets)
        print(f'{s.split(":")[0]}: {len(got)} file(s)')
        blocks += got
    for s, chars in glyphs:
        got = fetch(s, outdir, subsets, text=''.join(dict.fromkeys(chars)))
        print(f'{s.split(":")[0]}: {len(got)} glyph file(s) for {len(set(chars))} characters')
        blocks += got
    with open(os.path.join(outdir, 'fonts.css'), 'w') as f:
        f.write('\n'.join(blocks) + '\n')
    print('wrote', os.path.join(outdir, 'fonts.css'))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
