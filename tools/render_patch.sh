#!/bin/bash
# Run from the repository root with KiCad 10 and Node.js with sharp.
set -eu
board=assets/qset/patch.kicad_pcb
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
for angle in $(seq 0 5 355); do
  kicad-cli pcb render --width 720 --height 432 --rotate "-56,0,$angle" --zoom 1.04 -o "$dir/$angle.png" "$board" >/dev/null
done
node - "$dir" <<'JS'
const sharp = require('sharp');
const frames = Array.from({length:72},(_,i)=>({
  input: process.argv[2]+'/'+(i*5)+'.png', left:(i%8)*720, top:Math.floor(i/8)*432
}));
sharp({create:{width:5760,height:3888,channels:4,background:'#00000000'}})
  .composite(frames).webp({quality:86}).toFile('assets/qset/rotation.webp').catch(e=>{console.error(e);process.exitCode=1});
JS
kicad-cli pcb render --quality high --width 1350 --height 840 --rotate '-53,0,32' --zoom 1.04 -o assets/qset/kicad.png "$board" >/dev/null
