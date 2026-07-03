---
title: "CV"
permalink: /cv/
body_class: "prose cv"
description: "Curriculum vitae of Lang Huang — employment, education, industry experience, publications, and service."
redirect_from:
  - /resume
---

<p><a class="btn btn--accent" href="{{ site.author.cv_url }}" target="_blank" rel="noopener"><svg aria-hidden="true" style="width:1em;height:1em"><use href="#i-download"/></svg> Download CV (PDF)</a></p>

## Employment

- **April 2025 – Present** — Assistant Professor & Principal Investigator
  - National Institute of Informatics (NII)
  - The Graduate University for Advanced Studies (SOKENDAI)

## Education

- **Ph.D. in Information and Communication Engineering** — The University of Tokyo, 2025
- **M.S. in Intelligence Science** — Peking University, 2021
- **B.S. in Computer Science** — Beijing University of Posts and Telecommunications, 2018

## Industry Experience

- **November 2025 – June 2026** — Research Scientist (Part-time), Sakana AI, Tokyo
  - Time-series forecasting
- **January 2025 – March 2025** — Research Scientist Intern, Sakana AI, Tokyo
  - Implicit neural representation
- **May 2023 – August 2023** — Research Scientist Intern, Adobe, San Jose
  - Multi-modal representation learning
- **August 2021 – October 2022** — Research Intern, SenseTime Research, Beijing
  - Self-supervised representation learning

## Publications

<ol class="cv-pubs">
{%- assign cvpubs = site.data.publications | sort: 'year' | reverse -%}
{%- for pub in cvpubs -%}
<li>{{ pub.authors | replace: 'Lang Huang', '<strong>Lang Huang</strong>' }}. {{ pub.title }}. <span class="cv-venue">{{ pub.venue }} {{ pub.year }}</span>.</li>
{%- endfor -%}
</ol>

## Service

- **Area Chair** — NeurIPS 2026, ICML 2026
- **Reviewer** — CVPR 2022–2025, ECCV 2022–2026, ICLR 2024–2026, ICML 2025, NeurIPS 2023–2025, ICCV 2023, AAAI 2022–2023
- **Journal Reviewer** — T-PAMI, DMLR, CVIU
