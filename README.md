# LayneH.github.io

Personal academic website of **Lang Huang**. A small, hand-written Jekyll site
for GitHub Pages: one plain CSS file, one small JS file, YAML files as the
source of truth, light and dark themes.

## Everyday edits

| What | Where |
| --- | --- |
| Publications | [`_data/publications.yml`](_data/publications.yml) (file order = display order) |
| News | [`_data/news.yml`](_data/news.yml) (newest first; the homepage shows 5) |
| Research themes | [`_data/research.yml`](_data/research.yml) |
| Open positions | [`_data/openings.yml`](_data/openings.yml) |
| Homepage text | [`_pages/about.html`](_pages/about.html) |
| CV | [`_pages/cv.md`](_pages/cv.md) |
| Blog | add a file to `_posts/` (`math: true` loads MathJax for that post) |

### Add a publication

```yaml
- id: my-paper                 # anchor (/publications/#my-paper) and teaser file name
  selected: true               # also list it under "Selected work" on the homepage
  title: "My Great Paper"
  authors: "Lang Huang, Coauthor Two"   # "Lang Huang" is bolded automatically
  venue: "NeurIPS"
  year: 2027
  tagline: "Lead with the insight; add a number only when it is the point."
  links: { paper: https://arxiv.org/abs/…, code: https://github.com/…, project: https://… }
  media:
    type: image                # image | video
    src: /images/pubs/my-paper.jpg
    # poster: /images/pubs/my-paper-poster.jpg   # required for video
    alt: "What the teaser shows"
```

**Teasers** are shown at 16:10 (960×600 is plenty). Prefer the project page's
own animation (screen-record it, or convert its GIF/MP4); otherwise use a
figure that shows the paper's core message, cropped tightly so it reads at
240 px wide. A paper and its journal extension can share one homepage entry
via the `home:` block (see the SAT entry). Videos are muted H.264 MP4s of a few seconds with a poster frame;
they autoplay while on screen and pause off screen, and never autoplay
with reduced motion or Data Saver:

```sh
ffmpeg -i in.gif -movflags +faststart -pix_fmt yuv420p -vf "scale=960:-2" -an out.mp4
```

## Structure

```
_data/          publications, news, research, openings, navigation
_layouts/       default, page, post
_includes/      head, header, footer, icons, pub, news, profile-links
_pages/         about (homepage), publications, cv, year-archive (blog), 404, …
assets/css/     site.css   (design tokens at the top; dark theme included)
assets/js/      site.js    (theme toggle, teaser video playback)
images/pubs/    publication teasers
```

## Run locally

GitHub Pages builds the site on every push to `master`. To preview it locally
(Ruby 3+ and Bundler):

```sh
bundle install
bundle exec jekyll serve      # http://localhost:4000
```

Restart `serve` after editing `_config.yml`.

## Credits

Content © Lang Huang. Built with [Jekyll](https://jekyllrb.com/). An earlier
version of this site was based on the MIT-licensed
[academicpages](https://github.com/academicpages/academicpages.github.io) theme;
see [LICENSE](LICENSE).
