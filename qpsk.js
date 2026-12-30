// Gray-coded QPSK, ideal coherent detection, unit symbol energy.
// Share the same bits and standard normal draws across the noise sweep.
(function initializeQpsk(panel) {
  if (!panel) {
    // Leave the homepage idle until the digital link preview is requested.
    const preview = document.querySelector('.card-media[data-scene="simulator"]');
    if (preview) preview.addEventListener('preview', () => initializeQpsk(preview), {once:true});
    return;
  }
  const canvas = panel.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const input = panel.querySelector('input');
  const count = 200000;
  const level = Math.SQRT1_2;
  let seed = 2025;
  // Mulberry32. Centre each bin to keep the Box–Muller inputs off zero.
  function random() {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296 + 0.5 / 4294967296;
  }
  const sign = new Int8Array(3200);
  const signedNoise = new Float64Array(count);
  for (let i = 0; i < count; i += 2) {
    const r = Math.sqrt(-2 * Math.log(random()));
    const angle = random() * Math.PI * 2;
    const a=random()<.5?1:-1, b=random()<.5?1:-1;
    if(i<sign.length){sign[i]=a;sign[i+1]=b;}
    signedNoise[i] = a * r * Math.cos(angle);
    signedNoise[i+1] = b * r * Math.sin(angle);
  }

  function estimate(db) {
    const ratio = 10 ** (db / 10);
    const sigma = .5 / Math.sqrt(ratio);
    let errors = 0;
    // Flip each received component by its transmitted sign before thresholding.
    for (const noise of signedNoise) if (level + sigma * noise < 0) errors++;
    const p = errors / count;
    const z = 1.95996398454, a = z*z / count;
    const centre = (p + a/2) / (1+a);
    const half = z * Math.sqrt((p*(1-p) + a/4)/count) / (1+a);
    // Standard normal upper tail, integrated by Simpson's rule to 10 sigma.
    const x = Math.sqrt(2*ratio), step = (10-x)/512;
    let sum = 0;
    for (let j = 0; j <= 512; j++) {
      const weight = j === 0 || j === 512 ? 1 : j%2 === 0 ? 2 : 4;
      sum += weight * Math.exp(-.5 * (x + j*step)**2);
    }
    return {db, sigma, errors, p, theory:sum * step / (3*Math.sqrt(2*Math.PI)),
      low:errors ? centre-half : 0, high:centre+half};
  }

  function draw(sigma) {
    // Orthographic view of the analytical I/Q density, normalized to peak height.
    const scale = Math.min(3, window.devicePixelRatio || 1);
    const width = Math.ceil(canvas.getBoundingClientRect().width * scale);
    if (!width) return;
    canvas.width = width;
    canvas.height = Math.ceil(width*.56);
    ctx.scale(width/600, width/600);
    const n = 92, points = [];
    const f = x => Math.exp(-.5*((x-level)/sigma)**2) + Math.exp(-.5*((x+level)/sigma)**2);
    for (let i = 0; i <= n; i++) points.push(f(3.6*(i/n-.5)));
    const max = Math.max(...points)**2;
    const offset = (i,j) => {
      const h = points[i]*points[j]/max;
      return [300 + (i/n-.5)*399 - (j/n-.5)*184,
              206 + (i/n-.5)*82 + (j/n-.5)*158 - h*140, h];
    };
    // Draw strips back to front so the nearer surface occludes the far side.
    ctx.lineJoin = 'round';
    for (let j=0; j<=n; j++) {
      if (j) {
        const fill = new Path2D();
        for (let i=0; i<=n; i++) {
          const [x,y] = offset(i,j);
          fill.lineTo(x,y);
        }
        for (let i=n; i>=0; i--) {
          const [x,y] = offset(i,j-1);
          fill.lineTo(x,y);
        }
        fill.closePath();
        ctx.fillStyle='#092032';
        ctx.fill(fill);
      }
      for (let i=0; i<=n; i++) {
        const [x,y,h]=offset(i,j);
        const k=Math.sqrt(h);
        ctx.strokeStyle='rgba('+Math.round(38+150*k)+','+Math.round(146+109*k)+','+Math.round(167+59*k)+','+(.31+.68*k)+')';
        ctx.lineWidth=.74+k*.52;
        ctx.beginPath();
        if(j) {
          const [u,v]=offset(i,j-1);
          ctx.moveTo(u,v);
        }
        ctx.lineTo(x,y);
        if(i) {
          const [u,v]=offset(i-1,j);
          ctx.lineTo(u,v);
        }
        ctx.stroke();
      }
    }
    ctx.fillStyle='#a8c9d8';
    ctx.font='14px monospace';
    ctx.fillText('I', 160, 297);
    ctx.fillText('Q', 520, 252);
  }

  const rate = value => (value*100).toFixed(value===0 ? 2 : value<.0001 ? 5 : 4)+'%';
  const sweep = Array.from({length:21}, (_,i)=>estimate(i/2));
  panel.samples={sign,signedNoise:signedNoise.subarray(0,sign.length),sweep};
  if (!input) return;
  function refresh() {
    const v = sweep[Number(input.value)*2];
    const set = (key,value) => {
      const node=panel.querySelector('[data-'+key+']');
      if (node) node.textContent=value;
    };
    set('ratio',v.db.toFixed(1)+' dB');
    set('observed',rate(v.p));
    set('expected',rate(v.theory));
    set('interval',rate(v.low)+' – '+rate(v.high));
    set('errors',v.errors.toLocaleString('en-US'));
    input.setAttribute('aria-valuetext',v.db+' decibels');
    input.style.setProperty('--at',v.db*10+'%');
    draw(v.sigma);
  }
  input.addEventListener('input',refresh);
  const link=panel.querySelector('[download]');
  if (link) {
    const lines=['Eb_N0_dB,bits,bit_errors,simulated_BER,theoretical_BER,Wilson95_low,Wilson95_high'];
    for (const v of sweep) lines.push([v.db,count,v.errors,v.p,v.theory,v.low,v.high].join(','));
    link.href='data:text/csv;charset=utf-8,'+encodeURIComponent(lines.join('\r\n'));
  }
  panel.classList.add('loaded');
  refresh();
  if ('ResizeObserver' in window) new ResizeObserver(refresh).observe(canvas);
  else window.addEventListener('resize',refresh);
})(document.querySelector('.experiment'));
