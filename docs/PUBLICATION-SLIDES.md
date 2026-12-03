# Publication figure order

Verified on 2026-12-02 by matching the supplied figures to the paper captions. Page numbers below are PDF page numbers. The carousel follows the order of the `slides` array in `config/publications.json`.

| Paper | Source image stems, in playback order | Figure / PDF page |
| --- | --- | --- |
| CardioFAD | `CardioFAD_Teaser`, `CardioFAD_Framework` | Fig. 1 / p. 2; Fig. 2 / p. 3 |
| CoPeDiT | `CoPeDiT_Teaser`, `CoPeVAE`, `MDiT3D` | Fig. 1 / p. 2; Fig. 2 / p. 4; Fig. 3 / p. 5 |
| SPIRA | `SIPRA_Teaser`, `SPIRA_Motivation`, `SPIRA_Framework` | Fig. 1 / p. 2; Fig. 2 / p. 3; Fig. 3 / p. 4 |
| VolumeProbe | `VolumeProbe_Teaser`, `VolumeProbe_Motivation`, `VolumeProbe_Framework` | Fig. 1 / p. 2; Fig. 2 / p. 3; Fig. 3 / p. 4 |
| MeDUET | `MeDUET__Teaser`, `MeDUET_Framework` | Fig. 1 / p. 2; Fig. 2 / p. 3 |
| SAGCNet | `SAGCNet_Teaser`, `SAGCNet_Framework1`, `SAGCNet_Framework2` | Fig. 1 / p. 3; Fig. 2 / p. 4; Fig. 3 / p. 5 |
| LayersReg | `LayersReg_1`, `LayersReg.jpg_2` | Fig. 1 / p. 2; Fig. 2 / p. 4 |

SAGCNet Framework1 is the overall architecture; Framework2 is the VSGC module. LayersReg starts with the applications, challenges, and registration-pipeline comparison in Figure 1, followed by the full framework in Figure 2. Original filenames, including `SIPRA_Teaser`, the double underscore in `MeDUET__Teaser`, and `LayersReg.jpg_2.jpg`, are preserved.

## Checked paper versions

The six original sets were checked against these supplied PDF versions. Filenames identify the versions used for the page numbers above; no local directory is required to use the website.

- CardioFAD: `CardioFAD_NeurIPS_2026_CR_10.11.pdf` — [paper](https://arxiv.org/abs/2610.19050).
- CoPeDiT: `CoPeDiT_TMLR_camera_ready.pdf` — [paper](https://arxiv.org/abs/2602.18400).
- SPIRA: `SPIRA_ICLR2027_Arxiv_11.28.pdf` — [paper](https://arxiv.org/abs/2611.40158).
- VolumeProbe: `VolumeProbe_Neurips2026_CR_10.17.pdf` — [paper](https://arxiv.org/abs/2610.13915).
- MeDUET: `MeDUET_TIP_06.25.pdf` — [paper](https://arxiv.org/abs/2602.17901).
- SAGCNet: `Paper-0554.pdf` — [paper](https://arxiv.org/abs/2508.07041).

## Public evidence

LayersReg was checked against [arXiv:2606.26647v1 (PDF)](https://arxiv.org/pdf/2606.26647v1), pages 2 and 4, and the corresponding [HTML figure captions](https://arxiv.org/html/2606.26647v1). Both supplied JPG images were visually matched to Figures 1 and 2.

## Assets and playback

Originals are retained in `src/assets/publications/`. Run `node scripts/prepare-publication-images.mjs` after replacing or adding source images; it writes optimized WebP copies to `src/assets/publication-slides/`. Only optimized copies are bundled. The seven papers use 18 images, totaling approximately 2.0 MB as WebP compared with 22.3 MB of originals.

Each carousel loops automatically every 4 seconds with a 450 ms crossfade. Images use `object-fit: contain`. There are no visible controls: play/pause buttons, previous/next arrows, dots, and page counters are omitted. Playback continues on mouse hover and pauses while the carousel is offscreen or the page is in the background. Reduced-motion preference disables automatic playback and removes the fade.

The Project resource icon is the exact user-provided `project-page.svg`, copied to `src/assets/logos/`; its 24 px box contains a 20 px globe, matching the adjacent resource icons visually.
