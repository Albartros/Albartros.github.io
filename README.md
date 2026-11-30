# albartros.github.io

Personal research site for **Jim Zoladek** — RNA viruses, arboviruses and viral
translation. Static Jekyll site, served by GitHub Pages.

## Editing the content

Nothing on the site is hard-coded in HTML; every page reads from `_data/`:

| File | What it holds |
| --- | --- |
| `_data/profile.yml` | Name, affiliation, pitch, profile links, Scholar metrics |
| `_data/research.yml` | Research axes, model viruses, methods |
| `_data/publications.yml` | Full publication list (see fields below) |
| `_data/network.yml` | Collaborations, grants and awards |
| `_data/news.yml` | News timeline (`kind`: `paper`, `talk`, `award`, `lab`) |
| `_data/navigation.yml` | Top navigation |

### Adding a publication

Prepend a block to `_data/publications.yml` — the list is kept newest first and
pages group it by `year` on their own:

```yaml
- title: "Title as published"
  authors: "Zoladek J, Cannac M, Nisole S*"
  venue: "J Virol. 2027, 101(1):e00001-27."
  year: 2027
  link: "https://doi.org/10.1128/jvi.00001-27"
  jz: true            # co-authored by Jim — drives the "My papers" filter
  lab: true           # Nisole Lab publication
  featured: true      # optional, highlights it
  preprint: true      # optional, adds a Preprint badge
  citations: 0        # optional, Google Scholar snapshot
  tags: [arboviruses, translation]   # arboviruses · translation · innate-immunity · retroviruses · coronaviruses
```

Citation numbers and the `metrics:` block in `profile.yml` are **manual
snapshots** of Google Scholar, not a live feed. Refresh them when convenient;
the site states the date it shows.

Entries in `network.yml` marked `placeholder: true` render muted — they are
prompts to fill in, not real records. Remove the flag once the entry is real.

### Images

- **Article covers** — drop a first-page thumbnail in `img/covers/` and point to
  it with `cover: /img/covers/name.png` in `_data/publications.yml`. Without one
  the site draws a typographic stand-in. Covers tilt in 3D on hover, after the
  Steam trading-card effect (https://codepen.io/nelsonr/pen/WNQaZPb).
- **Portrait** — set `portrait: /img/portrait.jpg` in `_data/profile.yml` to show
  one in the hero, above the illustration.
- **Illustrations** — inline SVG line art in `_includes/figures/`, coloured by
  `_sass/pages/_figure.scss`. `motif-<axis id>.svg` must match an axis `id` in
  `_data/research.yml`.
- **Hero animation** — the strip under the header is cut out of
  `img/cycle-source.svg`, the author's own figure of the flavivirus replication
  cycle: the ER band becomes the stage, and the RNA, polyprotein and virion
  glyphs are lifted from it and animated. See `tools/README.md` to rebuild it.
  Motion lives in `_sass/pages/_cycle.scss`; every animation shares the `$cycle`
  duration and ends where it began, so the loop has no seam — change `$cycle` to
  retime the whole thing. Motion stops under `prefers-reduced-motion`.

## Local development

```bash
bundle install
bundle exec jekyll serve   # http://127.0.0.1:4000
```

CSS is compiled by Jekyll's own Sass from `_sass/app.scss`, so no separate build
step is needed. To iterate on styles with Dart Sass directly:

```bash
./watch.sh
```

### Structure

```
_data/        content
_includes/    header, footer, publication row, metrics panel
_layouts/     default.html, page.html
_sass/        helpers (tokens + BEM mixins), base, pages
css/app.css   compiled stylesheet (committed for the standalone watch workflow)
```

Design cues — restrained serif headings, a deep teal hero, publication-first
layout — are inspired by the Nisole Lab site (<https://www.nisolelab.com>).
