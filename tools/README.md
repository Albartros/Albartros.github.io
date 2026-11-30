# Rebuilding the hero figure

`_includes/figures/cycle.svg` is **not** hand-drawn: it is cut out of
`img/cycle-source.svg`, the author's own figure of the flavivirus replication
cycle (Inkscape export). Only the endoplasmic-reticulum band is kept, plus the
glyphs the animation moves around — viral RNA, polyprotein, virion.

To rebuild it after editing the source figure:

```bash
cd tools
node stamp.js        # ids + measured boxes for every element  -> src/
python3 extract.py   # ER stage and glyphs, pruned to the band -> src/
python3 assemble.py  # final _includes/figures/cycle.svg
```

The scripts expect `src/cycle.svg` (a copy of the source figure), write their
intermediates beside it, and need Playwright's Chromium for the measuring step.
Motion lives entirely in `_sass/pages/_cycle.scss`; nothing in the SVG animates
by itself.

The coordinates in that stylesheet are the source figure's own units
(viewBox `8 111 170 38.5`), so paths can be read straight off the drawing.
