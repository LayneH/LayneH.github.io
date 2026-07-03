---
title: "Publications"
permalink: /publications/
body_class: "pub-page"
description: "Selected and full list of Lang Huang's research publications."
redirect_from:
  - /publications.html
---

<p class="pub-note">You can also find the up-to-date list on my <a href="{{ site.author.googlescholar }}" target="_blank" rel="noopener">Google Scholar profile</a>. &nbsp;<span class="badge">^ corresponding author</span></p>

{%- assign pubs = site.data.publications | sort: 'year' | reverse -%}
{%- assign current_year = 0 -%}
<div class="pub-list">
{%- for pub in pubs -%}
  {%- if pub.year != current_year -%}
  <h2 class="pub-year">{{ pub.year }}</h2>
  {%- assign current_year = pub.year -%}
  {%- endif -%}
  {% include pub-row.html pub=pub palette=forloop.index0 %}
{%- endfor -%}
</div>
