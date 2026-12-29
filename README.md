# Kian Abbasi · Engineering Portfolio

Open `index.html` in a browser to preview the site. The portfolio uses HTML, CSS and vanilla JavaScript with no build step.

## Reproduce the QPSK experiment

[Open the simulator](projects/simulator.html) locally in a browser and download the CSV for 21 noise settings. [qpsk.js](qpsk.js) generates 200,000 bits per setting from seed 2025. The four peaks show the analytic I/Q density normalized to its maximum. The error counts come from a separate Monte Carlo calculation with common random numbers across the sweep.

At 5 dB, the simulation produces 1,241 bit errors. The analytical BER is about 0.005954. The CSV reports rates as fractions and the interactive display uses percentages. Each interval is a pointwise 95% Wilson interval. This browser demonstration uses ideal coherent QPSK and is separate from the Python transceiver with pulse shaping.

## Photonics figures

The PNGs are [KLayout exports](tools/export_layout.py) of [chip.gds](assets/photonics/chip.gds) from the [simulation archive](https://github.com/kianabbasi/silicon-photonics-mzi/tree/main/results). Run `python tools/export_layout.py` with `klayout==0.30.14` installed to reproduce them. The viewer shows silicon on layer 1/0 and port text on layer 11/0. The gold dimensions are KLayout ruler annotations. The script leaves the design file unchanged.

The plan SVGs use a common 78 × 10 µm window for cells DC_A, DC_B and DC_B0. The mask SVG shows the complete CHIP silicon layer.

For each design and wavelength, `peak-leakage.csv` contains 100 times the maximum of `leak_spectrum` over the 4,096 rows of `results/holdout/{A,B}.npz`. The slider in `photonics.js` includes those two percentage columns in wavelength order so the graph works offline.
