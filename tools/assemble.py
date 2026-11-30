"""Compose the hero figure: the extracted ER stage plus animated glyphs."""
import re, json

def optimise(svg_text, inner_only=True, digits=1):
    """Shrink an exported fragment: the viewBox already crops, so the source
    clip paths can go, and one decimal is sub-pixel at this size."""
    s = svg_text
    if inner_only:
        s = s[s.index('>', s.index('<svg')) + 1 : s.rindex('</svg>')]
    s = re.sub(r'\s(?:inkscape|sodipodi):[\w-]+="[^"]*"', '', s)
    s = re.sub(r'\sxmlns:(?:inkscape|sodipodi|svg)="[^"]*"', '', s)
    s = re.sub(r'\sclip-path="url\(#[^)]+\)"', '', s)
    s = re.sub(r'<clipPath[\s\S]*?</clipPath>', '', s)
    s = re.sub(r'<defs[^>]*>\s*</defs>', '', s)
    # round path data only: a transform matrix carries scale factors where the
    # third decimal still matters
    def round_nums(txt):
        return re.sub(r'-?\d+\.\d{3,}',
                      lambda m: f'{float(m.group()):.{digits}f}'.rstrip('0').rstrip('.') or '0', txt)
    s = re.sub(r'\sd="([^"]*)"', lambda m: ' d="%s"' % round_nums(m.group(1)), s)
    s = re.sub(r'\s(cx|cy|r|x|y|width|height)="(-?[\d.]+)"',
               lambda m: ' %s="%s"' % (m.group(1), round_nums(m.group(2))), s)
    s = re.sub(r'\sstyle="([^"]*)"', lambda m: '' if not m.group(1).strip() else m.group(0), s)
    kept = set(re.findall(r'url\(#([^)]+)\)', s)) | set(re.findall(r'href="#([^"]+)"', s))
    s = re.sub(r'\sid="([^"]+)"', lambda m: m.group(0) if m.group(1) in kept else '', s)
    for _ in range(6):
        s2 = re.sub(r'<g(?:\s+[^>]*)?></g>', '', s)
        if s2 == s: break
        s = s2
    s = re.sub(r'\s+', ' ', s)
    s = re.sub(r'>\s+<', '><', s)
    return s.strip()

stage = optimise(open('src/stage.svg').read())
stage = re.sub(r'<ns\d+:[^>]*/>', '', stage)
stage = re.sub(r'<defs[\s\S]*?</defs>', '', stage)
stage = re.sub(r'\sns\d+:[\w-]+="[^"]*"', '', stage)
glyphs = {n: optimise(open(f'src/glyph-{n}.frag').read(), inner_only=False)
          for n in ('virion', 'polyprotein', 'rna', 'rna2')}
# leftovers of the Inkscape export, and namespaced junk the browser invented
for n in glyphs:
    glyphs[n] = re.sub(r'<ns\d+:[^>]*/>', '', glyphs[n])
    glyphs[n] = re.sub(r'<defs[\s\S]*?</defs>', '', glyphs[n])
    glyphs[n] = re.sub(r'\sns\d+:[\w-]+="[^"]*"', '', glyphs[n])
# the followed RNA is tinted by CSS, so let its stroke inherit
import re as _re
for n in ('rna', 'rna2'):
    glyphs[n] = glyphs[n].replace('stroke:#000000', 'stroke:currentColor')
    # a hair thicker than in the printed figure, so it reads at hero size
    glyphs[n] = _re.sub(r'stroke-width:[\d.]+', 'stroke-width:0.45', glyphs[n])
for n, g in glyphs.items():
    print(n, len(g) // 1024, 'kB')
print('stage', len(stage) // 1024, 'kB')

# the nuclease, drawn in the figure's own flat style
enzyme = ('<g id="fvEnzyme">'
          '<path class="fv-jaw fv-jaw--top" d="M0 0 1.9-1.6A2.5 2.5 0 0 0-2.5 0Z" fill="#bc4450" '
          'stroke="#7d3831" stroke-width=".22"/>'
          '<path class="fv-jaw fv-jaw--bottom" d="M0 0 1.9 1.6A2.5 2.5 0 0 1-2.5 0Z" fill="#a73a46" '
          'stroke="#7d3831" stroke-width=".22"/>'
          '<circle cx="-1" cy="0" r=".35" fill="#2b1b1b"/></g>')

out = f'''<svg class="figure figure--cycle" viewBox="8 111 170 38.5" role="img"
  aria-labelledby="cycTitle cycDesc" preserveAspectRatio="xMidYMid slice">
  <title id="cycTitle">The flavivirus RNA cycle on the endoplasmic reticulum</title>
  <desc id="cycDesc">A viral RNA is translated into a polyprotein by ribosomes on the endoplasmic reticulum.
    It is then copied inside ER-derived replication factories. The copies leave: some are cut apart by
    interferon-induced nucleases in the cytosol, the others are packaged into new virions that bud into the ER
    lumen, while the original RNA returns to the ribosomes for another round of translation. The drawing is taken
    from the author's own figure of the flavivirus replication cycle.</desc>

  <defs>
    <g id="fvRna">{glyphs['rna']}</g>
    <g id="fvRna2">{glyphs['rna2']}</g>
    <g id="fvPoly">{glyphs['polyprotein']}</g>
    <!-- the particle: the envelope proteins lifted from the figure, with the
         membrane body they bud into drawn behind them -->
    <g id="fvVirion"><circle r="3.2" fill="#fbfcfd" stroke="#aeb4c7" stroke-width=".25"/>{glyphs['virion']}</g>
    {enzyme}
  </defs>

  <g class="fv-stage">{stage}</g>

  <g class="fv-track"><use href="#fvRna" class="fv-lead"/></g>
  <use href="#fvPoly" class="fv-poly"/>

  <use href="#fvRna2" class="fv-copy fv-copy--1"/>
  <use href="#fvRna2" class="fv-copy fv-copy--2"/>
  <use href="#fvRna" class="fv-copy fv-copy--3"/>
  <use href="#fvRna" class="fv-copy fv-copy--4"/>

  <use href="#fvVirion" class="fv-virion fv-virion--1"/>
  <use href="#fvVirion" class="fv-virion fv-virion--2"/>

  <use href="#fvRna2" class="fv-shard fv-shard--1"/>
  <use href="#fvRna2" class="fv-shard fv-shard--2"/>
  <use href="#fvEnzyme" class="fv-enzyme fv-enzyme--1"/>
  <use href="#fvEnzyme" class="fv-enzyme fv-enzyme--2"/>
</svg>
'''
open('/home/user/Albartros.github.io/_includes/figures/cycle.svg', 'w').write(out)
print('figure', len(out) // 1024, 'kB')
