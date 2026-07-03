---
title: "Sitemap"
permalink: /sitemap/
description: "All pages and posts on this site."
---

A list of the pages and posts on this site. Robots may prefer the [XML sitemap]({{ '/sitemap.xml' | relative_url }}).

## Pages
<ul>
{%- for p in site.pages -%}
  {%- if p.title and p.sitemap != false and p.url != '/404.html' -%}
  <li><a href="{{ p.url | relative_url }}">{{ p.title }}</a></li>
  {%- endif -%}
{%- endfor -%}
</ul>

## Posts
<ul>
{%- for post in site.posts -%}
  <li><a href="{{ post.url | relative_url }}">{{ post.title }}</a></li>
{%- endfor -%}
</ul>
