// Illustrations for the portfolio introduction. All dimensions are in CSS pixels.
(() => {
  const display = document.querySelector(".signal-display");
  const canvas = display.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const controls = display.querySelector(".display-controls");
  const choices = controls.querySelectorAll("[data-scene]");
  const playback = controls.querySelector(".playback");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const tau = 2 * Math.PI;
  const {sin, cos} = Math;
  let width, height, scale;
  let scene = "light";
  let time = 0;
  let playing = !motion.matches;
  let visible = false;
  let request = 0;
  let previous = 0;

  function line(color, weight = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function dot(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }

  function glow(x, y, r, color) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    dot(x, y, r, gradient);
  }

  function grid() {
    const spacing = Math.max(19, scale / 14);
    ctx.fillStyle = "#86c7e64a";
    for (let x = 0; x < width / 2; x += spacing) {
      for (let y = 0; y < height / 2; y += spacing) {
        ctx.fillRect(x, y, 1.3, 1.3);
        if (y) ctx.fillRect(x, -y, 1.3, 1.3);
        if (x) ctx.fillRect(-x, y, 1.3, 1.3);
        if (x && y) ctx.fillRect(-x, -y, 1.3, 1.3);
      }
    }
  }

  // Two ribbons of phase-shifted waves. The highlights follow the same curves.
  function waves() {
    const amplitude = scale * .31;
    for (let band = 0; band < 2; band++) {
      const phase = (band ? 2.9 : .1) - time * (band ? .69 : .85);
      const ink = band ? "#599cff" : "#59f7db";
      const gradient = ctx.createLinearGradient(-width / 2, 0, width / 2, 0);
      gradient.addColorStop(0, "transparent");
      gradient.addColorStop(.24, band ? "#4184ed" : "#159cca");
      gradient.addColorStop(.61, ink);
      gradient.addColorStop(1, band ? "#9877ff" : "#35baff");
      const y = (u, v) => amplitude * (
        sin(u * 9.4 + phase + v * 1.48) * (.42 + .56 * u) +
        .23 * sin(15 * u - time * .48 + 3 * v) + v * .34
      );
      for (let i = 0; i <= 46; i++) {
        const v = i / 46 - .5;
        ctx.beginPath();
        for (let j = 0; j <= 140; j++) {
          const u = j / 140;
          ctx.lineTo((u - .5) * width, y(u, v));
        }
        ctx.globalAlpha = .38 + .39 * Math.abs(v * 2);
        line(gradient, i === 0 || i === 46 ? 1.55 : .8);
      }
      for (let j = 0; j < 5; j++) {
        const u = (time * .135 + j / 5 + band * .1 + .055) % 1;
        const x = (u - .5) * width;
        const center = y(u, (j % 3 - 1) * .5);
        ctx.globalAlpha = Math.min(1, u * 4, (1 - u) * 14);
        glow(x, center, scale * .048, ink);
        dot(x, center, 2.1, "#eaffff");
      }
      ctx.globalAlpha = 1;
    }
  }

  // Ideal short dipole: radius proportional to the normalized field magnitude.
  function radiation() {
    const tilt = .48 + .24 * sin(time * .58);
    const lean = -.47 + .22 * cos(time * .44);
    const radius = scale * .52;
    function project(r, z, angle) {
      const x = r * cos(angle);
      const y = r * sin(angle) * sin(tilt) + z * cos(tilt);
      ctx.lineTo(radius * (x * cos(lean) - y * sin(lean)),
                 radius * (x * sin(lean) + y * cos(lean)));
    }
    ctx.beginPath();
    project(0, -.82, 0);
    project(0, .82, 0);
    line("#9ed9ff99", 1.4);
    for (let i = 1; i < 33; i++) {
      const theta = Math.PI * i / 33;
      const r = sin(theta);
      ctx.beginPath();
      for (let j = 0; j <= 100; j++) project(r*r, r*cos(theta), tau*j/100);
      line(i < 17 ? "#52a3ff75" : "#68fce1a6");
    }
    for (let i = 0; i < 52; i++) {
      const angle = tau*i/52 + time*.19;
      ctx.beginPath();
      for (let j = 0; j <= 64; j++) {
        const theta = Math.PI*j/64;
        project(sin(theta)**2, sin(theta)*cos(theta), angle);
      }
      line(sin(angle) > 0 ? "#66efef9c" : "#4688e455", 1.1);
    }
    glow(0, 0, scale * .09, "#4fcbff");
    dot(0, 0, 3, "white");
  }

  // Stylized I/Q clusters around the sixteen equally spaced symbol positions.
  function constellation() {
    const step = scale * .123;
    ctx.beginPath();
    ctx.moveTo(-4*step, 0);
    ctx.lineTo(4*step, 0);
    ctx.moveTo(0, -4*step);
    ctx.lineTo(0, 4*step);
    line("#8cb9d5ad");
    ctx.font = "bold 13px monospace";
    ctx.fillStyle = "#c2e3fc";
    ctx.fillText("Q", 8, -3.75 * step);
    ctx.fillText("I", 3.95 * step, 16);
    for (let i = 0; i < 16; i++) {
      const x = (i%4 * 2 - 3) * step;
      const y = (Math.floor(i/4) * 2 - 3) * step;
      const color = i%4 < 2 ? "#619fff" : "#6bffe2";
      const pulse = Math.max(0, cos(time * 2 - i * 2.4)) ** 10;
      glow(x, y, step * (.48 + .2 * pulse), color + "83");
      for (let j = 1; j <= 62; j++) {
        const angle = 2.4*j + i + time*.24;
        const radius = step*.46 * (j/62)**1.6 * (.83+.17*sin(j+time));
        dot(x+radius*cos(angle), y+radius*sin(angle), 1.1, color + "bd");
      }
      dot(x, y, 2 + pulse, "white");
    }
  }

  const scenes = {light: waves, rf: radiation, qam: constellation};
  function draw() {
    ctx.clearRect(-width/2, -height/2, width, height);
    grid();
    scenes[scene]();
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    scale = Math.min(width * .84, height * .91);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, canvas.width/2, canvas.height/2);
    draw();
  }

  function frame(now) {
    if (now - previous >= 32) {
      if (previous) time += Math.min(now - previous, 80) / 1000;
      previous = now;
      draw();
    }
    request = requestAnimationFrame(frame);
  }

  function sync() {
    cancelAnimationFrame(request);
    previous = 0;
    playback.classList.toggle("paused", !playing);
    playback.setAttribute("aria-label", playing ? "Pause animation" : "Play animation");
    if (playing && visible && !document.hidden) request = requestAnimationFrame(frame);
  }

  choices.forEach(button => button.addEventListener("click", () => {
    scene = button.dataset.scene;
    choices.forEach(choice => choice.setAttribute("aria-pressed", String(choice === button)));
    draw();
  }));
  playback.addEventListener("click", () => { playing = !playing; sync(); });
  motion.addEventListener("change", () => { playing = !motion.matches; sync(); });
  document.addEventListener("visibilitychange", sync);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  resize();
  sync();
  display.classList.add("ready");
  controls.hidden = false;
})();
