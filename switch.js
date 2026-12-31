// Orthographic concept illustration. The housing and wire bonds are illustrative.
// The switch uses the balanced-coupler convention in projects/silicon-photonics.
(() => {
  const figure = document.querySelector('.optical-switch');
  if (!figure) return;
  const canvas = figure.querySelector('canvas');
  const button = figure.querySelector('button');
  const status = figure.querySelector('output');
  const c = canvas.getContext('2d');
  if (!c) return;
  const width = 720, height = 490, scale = 2;
  canvas.width = width*scale;
  canvas.height = height*scale;
  c.scale(scale,scale);
  c.lineJoin='round';
  c.lineCap='round';
  const tau = Math.PI*2;
  const plane = [.89,-.34,.61,.5,360,227];
  const project = (x,y,z=0) => [360+.89*x+.61*y,227-.34*x+.5*y+z];
  function surface(z=0) {
    c.save();
    c.transform(...plane);
    c.translate(-.61*z/.6524,.89*z/.6524);
  }
  function gradient(x,y,u,v,...colors) {
    const g = c.createLinearGradient(x,y,u,v);
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function glow(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,'transparent');
    c.fillStyle=g;
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function path(points) {
    const p=new Path2D();
    points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));
    return p;
  }
  function stroke(p,color,w=1) {
    c.strokeStyle=color; c.lineWidth=w; c.stroke(p);
  }
  function line(points,color,w=1) {stroke(path(points),color,w);}
  function fill(p,color,edge,w=1) {
    c.fillStyle=color;c.fill(p);
    if(edge)stroke(p,edge,w);
  }
  function rect(x,y,w,h,color,edge) {
    c.fillStyle=color;c.fillRect(x,y,w,h);
    if(edge){c.strokeStyle=edge;c.lineWidth=.8;c.strokeRect(x,y,w,h);}
  }
  function disc(x,y,r,color) {
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
  }
  function slab(x,y,depth,h,top,front,left,edge) {
    const box=[[-x,-y],[x,-y],[x,y],[-x,y]].map(([a,b])=>project(a,b,depth));
    const lower=box.map(([a,b])=>[a,b+h]);
    for (const [i,j,color] of [[0,3,left],[3,2,front]]) {
      const face=path([box[i],box[j],lower[j],lower[i]]);
      face.closePath();fill(face,color,'#031825',.8);
    }
    const p=path(box);p.closePath();fill(p,top,edge);
  }
  const gold=()=>gradient(-150,-45,100,116,'#d08536','#ffe8a5','#b5793d','#ffebad','#d78f40');
  function background(){
    glow(380,235,239,'#55d3e929');
    surface(77);
    for(let i=-570;i<=570;i+=38){
      line([[-650,i],[650,i]],'#83e7ff12',.85);
      line([[i,-620],[i,620]],'#83e7ff12',.85);
      for(let j=-570;j<=570;j+=38)disc(i,j,1.15,'#a4e8f144');
    }
    glow(0,10,303,'#020c19fa');
    glow(0,10,255,'#000c19fa');
    c.restore();
    // Ground traces fan out from the carrier and taper into the grid.
    for(const sign of [-1,1]){
      for(let i=-6;i<=6;i++){
        const a=i*30, b=a+(i<0?-1:1)*(46+Math.abs(i)*8);
        const pts=[[a,126],[a,183+Math.abs(i)*4],[b,240+Math.abs(i)*14],[b,370]].map(([x,y])=>project(x,sign*y,45));
        line(pts,gradient(...pts[0],...pts[3],'#73eaec80','#6ac8ec48','#2b688500'),1.15);
        if(i%2===0)disc(...pts[2],2.5,'#7eedf692');
      }
    }
  }
  function carrier(){
    const edge=gradient(100,120,615,309,'#9ce1f0','#315477','#fff9da','#487488','#81bccc');
    const steel=gradient(228,390,635,240,'#82acbb','#244562','#0e172a','#3a596b','#122941','#34516b','#0b3248');
    const side=gradient(60,232,258,379,'#3b677b','#102d46','#143750','#0a1321','#7391a8');
    slab(227,155,36,11,'#283e50','#081828','#070e22','#598198');
    slab(229,157,29,7,'#15233a',steel,side,edge);
    slab(229,157,14,15,'#001323','#0b2238','#051827','#44607e');
    slab(229,157,9,6,gradient(128,115,585,350,'#194562','#0b2236','#1b435b','#0d273f'),steel,side,edge);
    for(let x=-207;x<=207;x+=18){
      const contact=path([project(x-5,157,16),project(x+5,157,16),project(x+5,157,28),project(x-5,157,28)]);
      fill(contact,gradient(...project(x-5,157,16),...project(x+5,157,28),'#8c623a','#ffdc94','#b16e30','#5a422d'));
    }
    for(const sign of [-1,1]){
      surface(9);
      c.scale(1,sign);
      for(let x=-207;x<=207;x+=18){
        rect(x-4,145,8,11,'#092137','#47687c');
        rect(x-3,146,6,9,gold());
        line([[x,145],[x,135],[x*.8,115]],'#608493',1);
      }
      for(let x=-189;x<=189;x+=18) {
        rect(x-6,114,12,21,'#030d14','#367297');
        rect(x-5.3,115,10.6,19.5,gold());
        rect(x-4.1,116,1.15,17,'#fff6c8');
      }
      for(let x of [-213,213]){
        disc(x,141,7.8,'#031627');disc(x,141,6.2,gold());disc(x,141,4,'#102433');
      }
      c.restore();
    }
    slab(208,103,1,9,'#203747',steel,side,edge);
    slab(205,100,-5,6,gradient(195,132,487,363,'#367691','#27495c','#0b2638','#143c53','#295976'),steel,side,'#aad5da');
    surface(-5);
    rect(-201,-96,402,192,gradient(-174,-100,153,85,'#122336','#214d66','#0e3046','#0c233b','#225d6a'),'#6eaeb9');
    for(let i=-198;i<=198;i+=4)line([[i,-94],[i,94]],'#b2faee0b',.65);
    for(let i=-93;i<=93;i+=4)line([[-199,i],[199,i]],'#b2faee0b',.65);
    // Patterned edge seals, bond pads, test structures and heater electrodes.
    for (const sign of [-1,1]){
      c.save();c.scale(1,sign);
      for(let j=0;j<4;j++) {
        line([[-199,90+j],[199,90+j]],j%2?'#1e596b':'#8aafad',.55);
        for(const end of [-1,1])line([[end*(196+j),34],[end*(196+j),91]],'#9cd3d9a0',.6);
      }
      for(let x=-189;x<=189;x+=18){
        const pad=x*.82;
        rect(pad-5,76,10,10,'#021624','#688e9e');
        rect(pad-4,77,8,8,gold());
        const end=pad*.81;
        line([[pad,76],[pad,72],[end,59],[end,56]],'#9dbeca',1.4);
        disc(end,56,1.2,'#a6c8d5');
      }
      for(let x of [-191,158]){
        for(let i=0;i<6;i++)for(let j=0;j<5;j++)rect(x+5.5*i,48+7.4*j,3.6,5.7,i%3?'#5a94a0':'#acc8c4');
        line([[x,86],[x+30,86]],'#f7cf87',1.4);
      }
      for(let j=0;j<4;j++){
        const y=40+j*5;
        line([[-153,y],[-125,y],[-100,26+j*4],[-88,26+j*4]],'#81cfde80',1);
        line([[153,y],[125,y],[100,26+j*4],[88,26+j*4]],'#81cfde80',1);
      }
      rect(-49,49,98,5,gold());
      for(const side of [-1,1]){
        rect(side*51-5,47,10,9,gold());
        line([[side*51,51],[side*65,51],[side*75,71],[side*99,71]],'#edc692',1.4);
      }
      c.restore();
    }
    c.restore();
    for(const sign of [-1,1])for(let x=-189;x<=189;x+=18){
      const p=new Path2D(), start=project(x*.82,81*sign,-5),end=project(x,125*sign,9);
      p.moveTo(...start);
      p.bezierCurveTo(...project(x*.84,88*sign,-38),...project(x,117*sign,-38),...end);
      stroke(p,'#130f14',3.5);
      stroke(p,gradient(start[0],start[1]-25,start[0],end[1]+3,'#90612f','#ffe4a5','#cf813a','#fff2ae','#a47340'),2.1);
      stroke(p,'#fff7ce8c',.65);
      disc(...start,2.2,'#ffebaf');
    }
  }

  // Two ports, two parallel couplers, and equal-length arms.
  function guide(side) {
    const p=new Path2D();
    p.moveTo(-323,side*25);
    p.lineTo(-189,side*25);
    p.bezierCurveTo(-155,side*25,-160,side*4,-130,side*4);
    p.lineTo(-105,side*4);
    p.bezierCurveTo(-79,side*4,-85,side*33,-55,side*33);
    p.lineTo(55,side*33);
    p.bezierCurveTo(85,side*33,79,side*4,105,side*4);
    p.lineTo(130,side*4);
    p.bezierCurveTo(160,side*4,155,side*25,189,side*25);
    p.lineTo(323,side*25);
    return p;
  }
  const guides=[guide(-1),guide(1)];
  background();
  c.save();
  c.globalCompositeOperation='destination-in';
  c.scale(width,height);
  const fade=c.createRadialGradient(.5,.5,.27,.5,.5,.5);
  fade.addColorStop(0,'black');
  fade.addColorStop(1,'transparent');
  rect(0,0,1,1,fade);
  c.restore();
  carrier();
  surface(-5);
  for(const p of guides) {
    stroke(p,'#000918',10);
    stroke(p,gradient(-192,-80,200,82,'#11617b','#468ca4','#46869b','#2c677f'),7.6);
    stroke(p,'#0a293d',5);
    stroke(p,'#588799',1);
  }
  c.restore();
  // Cache the metalwork at high resolution, then composite just the optical paths.
  const base=document.createElement('canvas');
  base.width=canvas.width; base.height=canvas.height;
  base.getContext('2d').drawImage(canvas,0,0);
  const control=figure.querySelector('.routing');
  const slider=control?.querySelector('input');
  function draw(phase,pulse){
    c.clearRect(0,0,width,height);
    c.drawImage(base,0,0,width,height);
    const cross=Math.sin(phase*Math.PI/2)**2;
    if(slider){
      const degrees=Math.round(phase*180);
      const p2=Math.round(cross*100);
      slider.value=degrees;
      slider.setAttribute('aria-valuetext',degrees+' degrees, P1 '+(100-p2)+' percent, P2 '+p2+' percent');
      control.querySelector('#phase-read').textContent=degrees+'°';
      control.querySelectorAll('div').forEach((meter,i)=>{
        const power=(i?p2:100-p2)+'%';
        meter.querySelector('b').textContent=power;
        meter.style.setProperty('--power',power);
      });
    }
    surface(-5);
    c.globalCompositeOperation='lighter';
    guides.forEach((p,i)=>{
      const out=i?cross:1-cross;
      const input=i?0:1;
      for(const [w,alpha,rgb] of [[48,.08,'0,166,255'],[26,.17,'0,183,248'],[14,.31,'0,230,214'],[7,.65,'0,252,194'],[3.4,1,'129,255,223']]){
        const g=c.createLinearGradient(-323,0,323,0);
        for(const [pos,brightness] of [[0,0],[.11,input],[.31,input],[.35,.78],[.65,.78],[.69,out],[.9,out],[1,0]]){
          g.addColorStop(pos,'rgba('+rgb+','+alpha*brightness+')');
        }
        stroke(p,g,w);
      }
      if(pulse!=null){
        const x=pulse*750-375;
        const a=x<-115?input:x<115?.68:out;
        if(a>0){
          c.globalAlpha=a;
          const g=gradient(x-54,0,x+12,0,'#76d9ff00','#a9e1ff45','#ffffff','#97edff00');
          stroke(p,g,7);
          stroke(p,g,12);
          c.globalAlpha=1;
        }
      }
    });
    c.restore();
    c.save();
    c.globalCompositeOperation='lighter';
    for(const [x,y,power] of [[-205,-25,1],[-117,0,.66],[117,0,.66],[205,-25,1-cross],[205,25,cross]]){
      c.globalAlpha=power;
      const [u,v]=project(x,y,-5);
      glow(u,v,46,'#1daafd6b');
      glow(u,v,16,'#5eeefdcd');
      disc(u,v,3.4,'#cbffff');
    }
    c.restore();
    for (const [y,power,label] of [[-25,1-cross,'P1'],[25,cross,'P2']]){
      const [u,v]=project(323,y,-5);
      c.font='600 19px ui-monospace, monospace';
      c.fillStyle=power>.5?'#88ffdf':'#95b0c2';
      c.fillText(label,u+10,v+5);
    }
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let frame, target=0, phase=0;
  function play(){
    cancelAnimationFrame(frame);
    status.textContent='Light exits at P'+(target+1);
    if(motion.matches || document.hidden) {
      phase=target;draw(phase);return;
    }
    const previous=phase, start=performance.now();
    let last=-100;
    function tick(now){
      const elapsed=now-start;
      if(elapsed>=1800){phase=target;draw(phase);return;}
      if(elapsed-last>32){
        const t=Math.min(1,elapsed/480);
        phase=previous+(target-previous)*t*t*(3-2*t);
        draw(phase,elapsed/1800);last=elapsed;
      }
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  draw(0);
  play();
  figure.classList.add('lit');
  button.hidden=false;
  button.addEventListener('click',()=>{target=1-target;play();});
  if(slider){
    control.hidden=false;
    slider.addEventListener('input',()=>{
      cancelAnimationFrame(frame);
      phase=slider.valueAsNumber/180;
      target=phase>=.5?1:0;
      status.textContent='';
      draw(phase);
    });
  }
  function settle(){
    cancelAnimationFrame(frame);
    if(status.textContent)phase=target;
    draw(phase);
  }
  motion.addEventListener('change',settle);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)settle();});
})();
