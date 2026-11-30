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
| `_data/group.yml` | Lab location, members, collaborations |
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

### Photos

Drop square images (~600×600) in `img/group/` and set `photo: /img/group/name.jpg`
in `_data/group.yml`. Without a photo a card falls back to initials.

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
layout — follow the Nisole Lab site (<https://www.nisolelab.com>).
