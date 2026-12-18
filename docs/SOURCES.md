# Sources and attribution

## Website template

Based on [Anleeno/anleeno-academic](https://github.com/Anleeno/anleeno-academic/tree/763fd7a64c2fbc9434dc6f04f4e0f64561faaee2). The original MIT copyright notice for Shubo Xu is retained in [LICENSE](../LICENSE).

The biography, CV and publication figures are Junkai Liu's supplied materials. Publication titles, authors and links are maintained in `config/publications.json`. Personal and third-party material is covered separately by [CONTENT-LICENSE.md](../CONTENT-LICENSE.md).

## Research in motion

The snapshots and silent videos in `src/assets/motion/` come from Junkai Liu's project pages.

- [StreamRefine](https://streamrefine.github.io/) provides the axial, sagittal and coronal views of refinement steps 1–4 from the [method illustration](https://github.com/streamrefine/streamrefine.github.io/tree/20785b35b7c155726eb5016197f23b46d8491cf9/static/images/method). The page draws a separate noise pattern for the starting state.
- [CardioFAD](https://cardiofad.github.io/) provides the generated [cardiac MRI slices](https://github.com/cardiofad/cardiofad.github.io/tree/b004246de83575379b42bc9cd1ae5f03642e96b8/static/videos/CMR/slices/UKBB/ukbb_case_001), [echocardiogram](https://github.com/cardiofad/cardiofad.github.io/tree/b004246de83575379b42bc9cd1ae5f03642e96b8/static/videos/intro-demo) and [selected keyframes](https://github.com/cardiofad/cardiofad.github.io/tree/b004246de83575379b42bc9cd1ae5f03642e96b8/static/images/intro-demo/keyframes). Filenames retain the original zero-based frame and slice indices.

## Logos

Logos identify the corresponding institutions and venues; their rights remain with the respective owners.

| Asset | Official source |
| --- | --- |
| `uni-birmingham.png` | [University of Birmingham](https://www.birmingham.ac.uk/) · [image](https://www.birmingham.ac.uk/_s1t51Q_1ec5bc30-c25a-40dd-b868-a8f016e0da87/static/img/icons/favicon-512x512.png) |
| `uni-usts.jpg` | [Suzhou University of Science and Technology](https://www.usts.edu.cn/xxgk/xgxh.htm) · [image](https://www.usts.edu.cn/__local/9/3A/9F/B8D76BE9E703B9C9903B96EDB95_F58EF816_3E65F.jpg?e=.jpg) |
| `uni-szut-crest.png` | [Suzhou University of Technology](https://www.szut.edu.cn/dxwh/xbxh.htm) · [image](https://www.szut.edu.cn/__local/2/FF/99/1EA4B2400ED9D7AB7C77B7CD397_88421994_5183.png) |
| `iclr.svg` | [ICLR 2027](https://iclr.cc/Conferences/2027) · [image](https://iclr.cc/static/core/img/ICLR-logo.svg) |
| `neurips.svg` | [NeurIPS](https://neurips.cc/) · [image](https://neurips.cc/static/core/img/NeurIPS-logo.svg) |
| `tmlr.jpg` | [TMLR](https://www.jmlr.org/tmlr/) · [image](https://www.jmlr.org/tmlr/img/tmlr.jpg) |
| `miccai2025.png` | [MICCAI 2025](https://conferences.miccai.org/2025/en/) · [image](https://conferences.miccai.org/2025/files/images/layout/en/miccai2025-mobile-logo.png) |

`project-page.svg` was supplied by the homepage owner.

## Visitor globe

The map uses [Natural Earth public-domain data](https://www.naturalearthdata.com/about/terms-of-use/):

- [1:50m Admin 0 Countries, source commit 9380cca](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/9380cca83db5f9aef52d5e762765100745f84b27/geojson/ne_50m_admin_0_countries.geojson). `src/data/landRows.json` stores 14,637 land points on a 0.9° grid. Each row holds latitude, column count and runs of start column, length and country code. Columns scale with the cosine of latitude.
- `src/data/countryCenters.json` contains 237 cartographic label anchors from the same dataset. Map markers represent aggregate activity by country or region. Their coordinates do not identify individual visitors.
- The globe and country controls follow [Ce Zhang’s visitor globe](https://github.com/zhangce01/zhangce01.github.io/blob/main/assets/js/visitorglobe.js). SVG flags come from [flag-icons](https://github.com/lipis/flag-icons) under its [MIT license](../public/flag-icons-LICENSE.txt).

The page uses actual aggregate counts from [Abacus](https://v2.jasoncameron.dev/abacus/) and country codes from [GeoJS](https://www.geojs.io/docs/v1/endpoints/country/). Third-party services receive network requests; the site stores daily counting status and aggregate counts, not IP addresses or precise visitor locations. Counts are browser-day estimates, not audited unique-person totals.

## Design references

Layout references supplied during development: [Jiale Wang](https://wangjiale.xyz/index.html), [Runjia Zeng](https://runjia.tech/), [Chenguo Lin](https://chenguolin.github.io/), [Ce Zhang](https://zhangce01.github.io/), [Jun Cen](https://cen-jun.com/), [Gaole Dai](https://daviddaiiiii.github.io/), [Shoubin Yu](https://yui010206.github.io/), and [Tidal Harley](https://tidalharley.github.io/). Their personal content and visitor counts are not used.
