source "https://rubygems.org"

# Pin Jekyll to the version GitHub Pages runs. This also forces
# jekyll-sass-converter 1.x (legacy Ruby Sass), so the local build behaves
# like production — including its stricter handling of CSS min()/max().
gem "jekyll", "3.10.0"

# webrick is no longer bundled with Ruby 3+, but `jekyll serve` needs it.
gem "webrick", "~> 1.8"

# Formerly-default stdlib gems that Ruby 3.4+/4.0 no longer bundles but that
# Jekyll 3.10 and its dependencies still require. (Harmless on GitHub Pages.)
gem "base64"
gem "csv"
gem "logger"
gem "bigdecimal"
gem "kramdown-parser-gfm"

group :jekyll_plugins do
  gem "jekyll-feed"
  gem "jekyll-sitemap"
  gem "jekyll-redirect-from"
end
