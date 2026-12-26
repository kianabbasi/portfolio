(() => {
  const choices = document.querySelector(".choices");
  const specs = document.querySelector(".specs");
  const closeup = document.querySelector(".closeup");
  const plan = document.querySelector(".plan");
  const designs = {
    a: {
      title: "One coupling section",
      description: "Two rails run side by side for one continuous section. This conventional directional coupler sets the baseline for the comparison.",
      dimensions: ["200 nm", "9.962 µm", "0 nm", "49.962 µm"],
      view: "Design A silicon rails approach one another and run parallel across a single coupling region.",
      mask: "Design A silicon mask with a single coupling section, drawn to scale."
    },
    b: {
      title: specs.querySelector("h3").textContent,
      description: specs.querySelector("p").textContent,
      dimensions: Array.from(specs.querySelectorAll("dd"), el => el.textContent),
      view: closeup.querySelector("img").alt,
      mask: plan.querySelector("img").alt
    },
    b0: {
      title: "Two sections without a delay",
      description: "Both rails follow equal paths. Keeping the gap and coupling lengths fixed isolates the effect of the extra path in design B.",
      dimensions: ["140 nm", "4 + 10 µm", "0 nm", "72 µm"],
      view: "Design B0 has symmetric silicon rails between coupling sections.",
      mask: "Design B0 silicon mask with equal path lengths, drawn to scale."
    }
  };

  function showImage(link, filename, alt) {
    const image = link.querySelector("img");
    link.href = "../assets/photonics/" + filename;
    image.src = link.href;
    image.alt = alt;
    if (image.animate && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      image.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 220 });
    }
  }

  const gapToggle = document.querySelector("#gap-toggle");
  let key = "b";
  let inspectGap = false;
  function updateCAD() {
    const design = designs[key];
    const label = "DC_" + key.toUpperCase();
    document.querySelector("#cell-name").textContent = label + " · 1/0";
    gapToggle.textContent = inspectGap ? "View coupler" : "Inspect gap";
    const alt = inspectGap
      ? label + " in KLayout. The two 450 nm waveguides have a " + design.dimensions[0] + " gap."
      : design.view;
    showImage(closeup, "klayout-" + (inspectGap ? "gap-" : "") + key + ".png", alt);
  }
  gapToggle.addEventListener("click", () => {
    inspectGap = !inspectGap;
    updateCAD();
  });
  gapToggle.hidden = false;
  const buttons = choices.querySelectorAll("button");
  buttons.forEach(button => button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    key = button.dataset.design;
    const design = designs[key];
    buttons.forEach(item => item.setAttribute("aria-pressed", item === button));
    updateCAD();
    showImage(plan, "plan-" + key + ".svg", design.mask);
    specs.querySelector("h3").textContent = design.title;
    specs.querySelector("p").textContent = design.description;
    specs.querySelectorAll("dd").forEach((item, i) => item.textContent = design.dimensions[i]);
  }));
  choices.hidden = false;

  // Inline the two percentage columns of peak-leakage.csv for local file previews.
  // Each pair is [A, B] at successive half-nanometre samples starting at 1530 nm.
  const measurements = [
    [6.1249865, 0.4290145],
    [6.0705444, 0.4159618],
    [6.0163176, 0.4031292],
    [5.9623065, 0.3905162],
    [5.9085116, 0.378122],
    [5.8549334, 0.365946],
    [5.8015722, 0.3539876],
    [5.7484286, 0.342246],
    [5.695503, 0.3307207],
    [5.6427958, 0.3194111],
    [5.5903075, 0.3083163],
    [5.5380385, 0.2974359],
    [5.4859892, 0.286769],
    [5.4341602, 0.2763152],
    [5.3825518, 0.2660737],
    [5.3311644, 0.2560439],
    [5.2799986, 0.246225],
    [5.2290548, 0.2366166],
    [5.1783333, 0.2272178],
    [5.1278347, 0.2180281],
    [5.0775594, 0.2090468],
    [5.0275077, 0.2002732],
    [4.9776802, 0.1917066],
    [4.9280772, 0.1833465],
    [4.8786992, 0.1751922],
    [4.9149002, 0.167243],
    [4.9653119, 0.1594982],
    [5.0159672, 0.1519572],
    [5.0668659, 0.1446193],
    [5.1180075, 0.1374839],
    [5.1693919, 0.1305504],
    [5.2210187, 0.1238179],
    [5.2728876, 0.117286],
    [5.3249984, 0.1109539],
    [5.3773507, 0.104821],
    [5.4299442, 0.1028461],
    [5.4827786, 0.1023639],
    [5.5358537, 0.1019675],
    [5.5891691, 0.1016571],
    [5.6427245, 0.1014326],
    [5.6965196, 0.1012941],
    [5.7505541, 0.1012417],
    [5.8048277, 0.1012753],
    [5.8593401, 0.101395],
    [5.9140909, 0.1016009],
    [5.9690799, 0.1018929],
    [6.0243068, 0.1022712],
    [6.0797711, 0.1027357],
    [6.1354726, 0.1032864],
    [6.191411, 0.1039236],
    [6.2475859, 0.104647],
    [6.3039971, 0.1054569],
    [6.3606441, 0.1063533],
    [6.4175267, 0.1073361],
    [6.4746446, 0.1084055],
    [6.5319974, 0.1095614],
    [6.5895847, 0.110804],
    [6.6474063, 0.1121332],
    [6.7054618, 0.1135492],
    [6.7637509, 0.1150518],
    [6.8222732, 0.1166413],
    [6.8810284, 0.1183177],
    [6.9400161, 0.1200809],
    [6.9992361, 0.121931],
    [7.0586879, 0.1238682],
    [7.1183712, 0.1258924],
    [7.1782857, 0.1280036],
    [7.2384311, 0.130202],
    [7.2988069, 0.1324876],
    [7.3594128, 0.1348604],
    [7.4202485, 0.1373204]
  ];
  const slider = document.querySelector("#wavelength");
  const guide = document.querySelector(".guide");
  const markers = guide.querySelectorAll("i");
  const readouts = [document.querySelector("#single"), document.querySelector("#double")];
  const last = measurements.length - 1;
  const fractionFromTop = value => 1 - value / 8;
  ["#curve-a", "#curve-b"].forEach((selector, column) => {
    const points = measurements.map((row, i) => [700 * i / last, 240 * fractionFromTop(row[column])]);
    document.querySelector(selector).setAttribute("points", points.join(" "));
  });

  function updateSpectrum() {
    const index = Math.round((slider.valueAsNumber - Number(slider.min)) / Number(slider.step));
    const values = measurements[index];
    document.querySelector("#nm").textContent = slider.value + " nm";
    guide.style.setProperty("--position", 100 * index / last + "%");
    values.forEach((value, i) => {
      readouts[i].textContent = value.toFixed(3) + "%";
      markers[i].style.top = 100 * fractionFromTop(value) + "%";
    });
    slider.setAttribute("aria-valuetext", slider.value + " nanometres, A " +
      readouts[0].textContent + " leakage, B " + readouts[1].textContent + " leakage");
  }
  slider.addEventListener("input", updateSpectrum);
  updateSpectrum();
  document.querySelector(".spectrum").hidden = false;
})();
