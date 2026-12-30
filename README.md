# Kian Abbasi · Engineering Portfolio

Open `index.html` in a browser to preview the site. The portfolio uses HTML, CSS and vanilla JavaScript with no build step.

## Homepage illustration

[switch.js](switch.js) draws an orthographic concept illustration of the Mach–Zehnder switch. The package, bond wires, scale and visible colours are artistic choices. Switching the output varies the relative phase between zero and π using ideal balanced couplers. The brief pulse shows the direction of travel. The [case study](projects/silicon-photonics.html) contains the actual layout, model comparison and data. Reduced motion displays the selected state immediately. Without scripts, the homepage shows the KLayout export.

## Homepage highlights

The seven project summaries in [index.html](index.html) pair tools with results and direct links to evidence. [highlights.js](highlights.js) adds skill filters and a project selector. Without JavaScript, all seven case study links and images remain available. To add a study, pair a selector with its article using `aria-controls`. Skill counts come from each selector’s `data-topics` attribute.

## Quantitative equity research

[The case study](projects/equity-research.html) and homepage share a five-point cost comparison. The source is [report/grid.csv](https://github.com/kianabbasi/equity_research/blob/218b65305aa886ebc38d9f4114d6a532c01a77fc/report/grid.csv). The chart uses only those five runs. Its reference cost is 10 bp per side. The figures in assets/equity-{filter,result,risk,covariance}.svg come from portfolio/figures/{02_filter,04_result,06_risk,09_covariance}.svg in that revision. The thumbnail shows the same five mean differences. For a new run, update the costGrid rows in studies.js, the table, figures, source links, summary text and thumbnail together.

## Reproduce the QPSK experiment

[Open the simulator](projects/simulator.html) locally in a browser and download the CSV for 21 noise settings. [qpsk.js](qpsk.js) generates 200,000 bits per setting from seed 2025. The four peaks show the analytic I/Q density normalized to its maximum. The error counts come from a separate Monte Carlo calculation with common random numbers across the sweep.

At 5 dB, the simulation produces 1,241 bit errors. The analytical BER is about 0.005954. The CSV reports rates as fractions and the interactive display uses percentages. Each interval is a pointwise 95% Wilson interval. This browser demonstration uses ideal coherent QPSK and is separate from the Python transceiver with pulse shaping.

## Interactive case studies

The paired canvases in [studies.js](studies.js) use one independent variable per example. The home page lets readers switch from animations to design images. The case studies include keyboard sliders, playback buttons and captions. Automatic playback runs once and respects reduced-motion preferences.

| Study | Basis of the animation |
| --- | --- |
| Compass | Ideal linear analyser with 70% polarization at 30°. The design photos and sketch are separate. |
| Interferometer | Lossless balanced couplers. The study reports the simulated spectra separately. |
| QPSK | First 1,600 symbols and full error counts from the seeded 200,000-bit sweep in qpsk.js. |
| QSET | Ellipse axis ratios and pass margins from three MATLAB samples. The KiCad board uses a 60 mm illustrative edge and omits the feed. |
| Dispenser | [Team assembly, prototype and firmware](https://github.com/kianabbasi/Automated-Fluid-Dispenser). Times exclude indexing and alignment. |
| Schedulix | Worked scheduling example with two parallel activities and a shared successor. |
| Nokia | Illustrative normalized trace with synthetic noise and a short peak. |

To regenerate the 72-view board atlas, run `bash tools/render_patch.sh` from the repository root with KiCad 10, Node.js and sharp available. The [KiCad file](assets/qset/patch.kicad_pcb) is a reconstruction for visualization only. Dimensions of the simulated patch take precedence over preliminary design sketches.

## Photonics figures

The PNGs are [KLayout exports](tools/export_layout.py) of [chip.gds](assets/photonics/chip.gds) from the [simulation archive](https://github.com/kianabbasi/silicon-photonics-mzi/tree/main/results). Run `python tools/export_layout.py` with `klayout==0.30.14` installed to reproduce them. The viewer shows silicon on layer 1/0 and port text on layer 11/0. The gold dimensions are KLayout ruler annotations. The script leaves the design file unchanged.

The plan SVGs use a common 78 × 10 µm window for cells DC_A, DC_B and DC_B0. The mask SVG shows the complete CHIP silicon layer.

For each design and wavelength, `peak-leakage.csv` contains 100 times the maximum of `leak_spectrum` over the 4,096 rows of `results/holdout/{A,B}.npz`. The slider in `photonics.js` includes those two percentage columns in wavelength order so the graph works offline.
