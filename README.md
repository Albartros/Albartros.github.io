# albartros.github.io

Personal research site for **Jim Zoladek** — RNA viruses, arboviruses and viral
translation. Static Jekyll site, served by GitHub Pages.

## Editing the content

Nothing on the site is hard-coded in HTML; every page reads from `_data/`:

| File | What it holds |
| --- | --- |
| `_data/profile.yml` | Name, affiliation, pitch, profile links, Scholar metrics |
| `_data/research.yml` | Research axes, model viruses, methods |
| `_data/publications.yml` | Publication list — Jim's own papers only (see fields below) |
| `_data/funding.yml` | Funder logos (home page strip), grants and awards |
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
  featured: true      # optional, highlights it
  preprint: true      # optional, adds a Preprint badge
  citations: 0        # optional, Google Scholar snapshot
  abstract: >-        # optional, trimmed to two lines with a "Read more" toggle
    …
  tags: [arboviruses, translation]   # arboviruses · translation · innate-immunity · retroviruses · coronaviruses
```

Citation numbers and the `metrics:` block in `profile.yml` are **manual
snapshots** of Google Scholar, not a live feed. Refresh them when convenient;
the site states the date it shows.

Entries in `funding.yml` marked `placeholder: true` render muted — they are
prompts to fill in, not real records. Remove the flag once the entry is real.

### Funders

Add or remove one in `funding.yml` and the home page strip follows. Put the
logo in `img/funders/` and give the height it should sit at:

```yaml
funders:
  - name: Agence nationale de la recherche
    url: https://anr.fr/
    logo: /img/funders/anr.png
    height: 40      # px; logos come in every proportion, this evens the row
```

Grants and awards live on `/funding/`, which is deliberately out of the main
navigation — it is linked from the foot of the home page and from the footer.

### Images

- **Article covers** — the first page of the paper, in `img/covers/`, wired up
  with `cover:` and `featured: true` in `_data/publications.yml`. The home page
  shelf shows the featured ones; see `img/covers/README.md`.
- **Hero figure** — the frame beside the title: drop the file in `img/hero/` and
  set `hero_image` (plus `hero_image_alt` and `hero_caption`) in
  `_data/profile.yml`. Empty, it renders as a placeholder frame.
- **Illustrations** — inline SVG line art in `_includes/figures/`, coloured by
  `_sass/pages/_figure.scss`. `motif-<axis id>.svg` must match an axis `id` in
  `_data/research.yml`.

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
