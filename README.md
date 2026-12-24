# Kian Abbasi · Engineering Portfolio

Open `index.html` in a browser to preview the site. The portfolio uses HTML, CSS and vanilla JavaScript with no build step.

`hero.js` draws three illustrative scenes on a canvas. The light waves, ideal dipole pattern and 16-QAM constellation are conceptual graphics. The research evidence is on the individual project pages. The animation pauses offscreen, respects reduced motion and falls back to the static waveform when JavaScript is unavailable.

## Photonics figures

The silicon views use layer 1/0 of [chip.gds](assets/photonics/chip.gds) from the [simulation archive](https://github.com/kianabbasi/silicon-photonics-mzi/tree/main/results). The plan SVGs use a common 78 × 10 µm window for cells DC_A, DC_B and DC_B0. The mask SVG shows the complete CHIP cell. The 3D views extrude the silicon polygons to the modeled 220 nm thickness and use illustrative lighting. They depict proposed devices.

For each design and wavelength, `peak-leakage.csv` contains 100 times the maximum of `leak_spectrum` over the 4,096 rows of `results/holdout/{A,B}.npz`. The slider in `photonics.js` includes those two percentage columns in wavelength order so the graph works offline.
