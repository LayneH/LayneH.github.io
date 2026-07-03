# LayneH.github.io

Personal academic website for **Lang Huang** — a small, hand-written Jekyll
theme (no framework, no jQuery) built for GitHub Pages. Light/dark themes,
media-rich publication cards, and a single YAML file as the source of truth
for papers.

## Everyday edits

**Add or edit a publication** — edit [`_data/publications.yml`](_data/publications.yml).
Order in the file = display order (newest first). `selected: true` also shows a
paper as a big card on the homepage. `"Lang Huang"` is auto-bolded in author
lists. To attach a teaser, drop a file in [`images/pubs/`](images/pubs/) named
after the entry's `id` and add a `media:` block:

```yaml
- id: my-paper
  selected: true
  title: "My Great Paper"
  authors: "Lang Huang, Coauthor Two"
  venue: "NeurIPS"
  year: 2027
  tagline: "One sentence shown on the homepage card."
  links: { paper: https://arxiv.org/abs/…, code: https://github.com/…, project: https://… }
  media:                                   # omit this block for a gradient placeholder
    type: image                            # image | video
    src: /images/pubs/my-paper.jpg
    # poster: /images/pubs/my-paper.jpg    # required when type: video
    alt: "What the teaser shows"
```

- **Images**: ~16:10, ~1200px wide, keep under ~200 KB.
- **Videos**: H.264 MP4, muted (no audio track), a few seconds, under ~2.5 MB.
  They lazy-load and autoplay only while in view (and never under reduced-motion
  or Data Saver). Convert a GIF with:
  `ffmpeg -i in.gif -movflags +faststart -pix_fmt yuv420p -vf "scale=1024:-2" -an out.mp4`
- **No teaser?** Leave `media:` out — the card shows a tasteful venue/year gradient.

**Add news** — edit [`_data/news.yml`](_data/news.yml) (newest first; `text` is Markdown).
The homepage shows the latest few and folds the rest into "Earlier news".

**Edit bio / sections** — [`_pages/about.md`](_pages/about.md) is the homepage.
**CV** — [`_pages/cv.md`](_pages/cv.md). **Blog** — add a file to `_posts/`
(set `math: true` in a post's front matter to load MathJax for that post only).

## Structure

```
_data/            publications.yml, news.yml, navigation.yml  (content data)
_layouts/         default, home, page, post
_includes/        head, nav, hero, footer, icons + pub-* card/row/media
_sass/            _tokens (design tokens + dark mode), _base, _nav, _home, _pubs, _page
assets/           css/main.scss (entry), js/site.js
images/pubs/      per-paper teasers (png/jpg/mp4)
_pages/           about, publications, cv, year-archive, 404, sitemap, terms
```

Theming is driven by CSS custom properties in `_sass/_tokens.scss`; dark mode
follows the OS preference and a manual toggle (persisted in `localStorage`).

## Run locally

GitHub Pages builds this automatically on push to `master`. To preview locally
you need Ruby 3.x+ and Bundler:

```sh
bundle install
bundle exec jekyll serve      # http://localhost:4000
```

`_config.yml` is not reloaded on `serve` — restart after editing it.

## Credits

Content © Lang Huang. Built with [Jekyll](https://jekyllrb.com/). The earlier
version of this site was based on the MIT-licensed
[academicpages](https://github.com/academicpages/academicpages.github.io) /
[Minimal Mistakes](https://mmistakes.github.io/minimal-mistakes/) theme; see
[LICENSE](LICENSE).
