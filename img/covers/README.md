# Publication covers

The first page of the article, shown on the home page shelf. Put the image here
and point to it from `_data/publications.yml`:

```yaml
- title: "…"
  cover: "/img/covers/mitd1-pnas.webp"
  featured: true     # the shelf shows the entries flagged featured
```

Export the first page at about 560 px wide (WebP, quality ~85, 50–80 kB) — a
PDF page at 72 dpi is already close. Publishers generally allow a first-page
thumbnail of your own article; check the licence when in doubt.

Without a `cover`, the include draws a typographic stand-in, and the
publication list shows no thumbnail at all.
