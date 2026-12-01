---
title: "CV"
permalink: /cv/
layout: page
raw: true
description: "Curriculum vitae of Lang Huang: employment, education, industry experience, publications, and service."
redirect_from:
  - /resume
---
<header class="page-head">
  <h1>Curriculum Vitae</h1>
  <div class="page-head__actions">
    <a class="button" href="{{ site.author.cv_url }}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-download"/></svg>Download PDF</a>
  </div>
</header>

<section class="section row">
<div class="section__label"><h2>Employment</h2></div>
<div class="cv" markdown="1">
- **Assistant Professor & Principal Investigator**, Apr 2025 – present
  - National Institute of Informatics (NII) and The Graduate University for Advanced Studies (SOKENDAI)
</div>
</section>

<section class="section row">
<div class="section__label"><h2>Education</h2></div>
<div class="cv" markdown="1">
- **Ph.D. in Information and Communication Engineering**, The University of Tokyo, 2025
- **M.S. in Intelligence Science**, Peking University, 2021
- **B.S. in Computer Science**, Beijing University of Posts and Telecommunications, 2018
</div>
</section>

<section class="section row">
<div class="section__label"><h2>Industry</h2></div>
<div class="cv" markdown="1">
- **Research Scientist (Part-time)**, Sakana AI, Tokyo, Nov 2025 – Jun 2026
  - Time-series forecasting
- **Research Scientist Intern**, Sakana AI, Tokyo, Jan – Mar 2025
  - Implicit neural representation
- **Research Scientist Intern**, Adobe, San Jose, May – Aug 2023
  - Multi-modal representation learning
- **Research Intern**, SenseTime Research, Beijing, Aug 2021 – Oct 2022
  - Self-supervised representation learning
</div>
</section>

<section class="section row">
<div class="section__label"><h2>Publications</h2></div>
<div>
<ol class="cv-pubs">
{%- assign cvpubs = site.data.publications | sort: 'year' | reverse -%}
{%- for pub in cvpubs %}
<li>{{ pub.authors | escape | replace: site.author.name, '<strong>Lang Huang</strong>' }}. {{ pub.title }}. <em>{{ pub.venue }} {{ pub.year }}</em>.</li>
{%- endfor %}
</ol>
</div>
</section>

<section class="section row">
<div class="section__label"><h2>Service</h2></div>
<div class="cv" markdown="1">
- **Area Chair**, NeurIPS 2026, ICML 2026, ICLR 2027
- **Senior Program Committee**, AAAI 2027
- **Associate Editor**, IEEE CIL
- **Conference Reviewer**, CVPR 2022–2025, ECCV 2022–2026, ICLR 2024–2026, ICML 2025, NeurIPS 2023–2025, ICCV 2023, AAAI 2022–2023
- **Journal Reviewer**, T-PAMI, DMLR, CVIU
</div>
</section>
