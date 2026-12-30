// Local, deterministic illustrations. The captions on each page identify
// the source and scope of each model. Frames depend only on the controls.
(() => {
  const mint='#78f0d3', blue='#8abaff', amber='#ffc574', white='#edf8fd',
    muted='#aec8d7', line='#35556b', navy='#0b2233', tau=2*Math.PI;
  const {sin,cos,PI,round}=Math;
  const series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const clamp=x=>Math.min(1,Math.max(0,x));
  const font='ui-monospace, Consolas, monospace';
  let qpsk=document.querySelector('.experiment')?.samples;

  function sheet(canvas) {
    // Keep a fixed design space for an accurate, sharp export on small screens.
    const c=canvas.getContext('2d');
    canvas.width=1260;
    canvas.height=780;
    c.scale(3,3);
    c.lineJoin='round';
    c.lineCap='round';
    function path(pts,color=muted,width=1,dash=[],fill) {
      c.beginPath();
      pts.forEach(([x,y],i)=>i ? c.lineTo(x,y) : c.moveTo(x,y));
      if(fill){ c.fillStyle=fill; c.fill(); }
      c.strokeStyle=color; c.lineWidth=width; c.setLineDash(dash); c.stroke(); c.setLineDash([]);
    }
    function text(str,x,y,color=muted,size=13,align='left') {
      c.font='500 '+size+'px '+font; c.fillStyle=color; c.textAlign=align;
      c.fillText(str,x,y);
    }
    function dot(x,y,r,color=mint,fill=color,w=1) {
      c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=fill; c.fill();
      c.strokeStyle=color; c.lineWidth=w; c.stroke();
    }
    function box(x,y,w,h,fill,edge=fill,r=4) {
      c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
      c.lineWidth=1;c.strokeStyle=edge;c.stroke();
    }
    function mark(x,y,color=mint){
      dot(x,y,9,color+'22');dot(x,y,4,color,navy,2);dot(x,y,1.5,white);
    }
    function bg(){
      const grad=c.createRadialGradient(220,130,0,220,130,248);
      grad.addColorStop(0,'#11364b');grad.addColorStop(1,'#081c2c');
      c.fillStyle=grad;c.fillRect(0,0,420,260);
      for(let i=0;i<21;i++)for(let j=0;j<13;j++){
        c.fillStyle='#92cadc36';c.fillRect(10+i*20,10+j*20,1.1,1.1);
      }
    }
    function axes(labels,ticks) {
      labels.forEach((s,i)=>{
        const y=46+156*i/(labels.length-1);
        path([[58,y],[389,y]],line); text(s,49,y+4,muted,13,'right');
      });
      ticks.forEach((s,i)=>{
        const x=58+331*i/(ticks.length-1);
        path([[x,46],[x,202]],'#27485c'); text(s,x,225,muted,13,'center');
      });
    }
    function marker(t,vals){
      const x=58+331*t;
      path([[x,41],[x,208]],'#d2eaff99',1,[3,4]);
      vals.forEach(([v,k])=>mark(x,202-156*v,k));
    }
    function curve(fn,k){
      path(series(181,i=>[58+331*i/180,202-156*fn(i/180)]),k,2.4);
    }
    function title(a,b=''){
      text(a,18,25,white,14); text(b,402,25,mint,14,'right');
    }
    return {c,bg,path,text,dot,box,mark,axes,marker,curve,title};
  }

  function compass({path,text,dot,mark,title}, {axes,curve,marker,title:label,text:note},t){
    const a=t*PI, sun=PI/6, I=x=>.5+.35*cos(2*(PI*x-sun));
    title('Linear analyser',round(180*t)+'°');
    const cx=210,cy=137;
    function polar(r,w){return [cx+r*cos(w),cy-r*sin(w)]}
    dot(cx,cy,99,'#507889','#0a2032');
    for(let i=0;i<120;i++){
      const w=i*tau/120;
      path([polar(i%5 ? 91:86,w),polar(96,w)],i%5?'#4b6a7d':muted,i%5?1:1.5);
    }
    dot(cx,cy,80,mint,'rgba(64,209,187,'+I(t)*.22+')',1.5);
    for(let i=-72;i<=72;i+=8){
      const h=Math.sqrt(78**2-i*i);
      path([-h,h].map(u=>[cx+u*cos(a)-i*sin(a),cy-u*sin(a)-i*cos(a)]),'#71ddcf77',1.1);
    }
    path([polar(-80,sun),polar(80,sun)],amber,2,[4,5]);
    path([polar(-80,a),polar(80,a)],mint,2.7);
    mark(...polar(80,a));dot(cx,cy,4,white);
    text('30°',312,78,amber,14); text('0°',321,142); text('90°',133,47);
    label('Relative intensity',I(t).toFixed(3));axes(['1.0','0.75','0.5','0.25','0'],['0°','45°','90°','135°','180°']);
    curve(I,mint);marker(t,[[I(t),mint]]);note('Analyser angle',224,249,muted,13,'center');
    return 'Angle '+round(180*t)+'° · Intensity '+I(t).toFixed(3);
  }

  function switchModel({path,text,dot,title,box},g,t){
    const p=x=>.5+.5*cos(tau*x),power=p(t);
    title('Ideal interferometer',round(t*360)+'°');
    for(const sign of [-1,1]){
      const pts=series(301,i=>{
        const x=i/300;
        const r=clamp(Math.min(x,1-x)*7);
        return [80+235*x,134+sign*46*(1-cos(r*PI))/2];
      });
      path(pts,'#24495e',12);path(pts,sign===1?blue:mint,2.6);
      path(series(141,i=>[124+i*1.05,134+sign*46+10*sin(tau*(i/35+(sign===-1?t:0)))]),white,1.2);
      const out=sign===1?1-power:power;
      path([[315,134],[350,134+sign*40],[400,134+sign*40]],line,8);
      if(out>.0001)path([[315,134],[350,134+sign*40],[400,134+sign*40]],sign===1?blue:mint,1+6*out);
      text((100*out).toFixed(1)+'%',400,124+sign*40,sign===1?blue:mint,13,'right');
    }
    path([[16,134],[80,134]],mint,5);
    for(const x of [80,315]){box(x-11,118,22,32,'#1d5165',muted);path([[x-7,143],[x+7,125]],white,2);}
    text('Input',14,117);text('Δφ',197,64,mint,15,'center');
    text('50/50',80,177,muted,13,'center');text('50/50',315,212,muted,13,'center');
    text('P1',388,62,mint);text('P2',388,205,blue);
    g.title('Output power','P1 + P2 = 1');
    g.axes(['100%','75%','50%','25%','0'],['0°','90°','180°','270°','360°']);
    g.curve(p,mint);g.curve(x=>1-p(x),blue);g.marker(t,[[power,mint],[1-power,blue]]);
    g.text('Relative phase',224,249,muted,13,'center');
    return 'Phase '+round(t*360)+'° · P1 '+(100*power).toFixed(1)+'% · P2 '+(100*(1-power)).toFixed(1)+'%';
  }

  function radio({title,path,text,dot,mark,c},g,t,index){
    const samples=[[2.400,3.582,-12.279],[2.425,1.393,-10.576],[2.450,3.674,-10.193]];
    const [f,ar,s]=samples[index], r=10**(-ar/20);
    const pt=a=>[210+96*cos(a),135-96*r*sin(a)];
    title('Polarization ellipse',f.toFixed(3)+' GHz');
    dot(210,135,96,'#608699','#0b2537');
    path([[85,135],[335,135]],line);path([[210,36],[210,234]],line);
    path(series(161,i=>pt(tau*i/160)),mint,2);
    path([[210,135],pt(t*tau)],amber,2.5);mark(...pt(t*tau),amber);
    text('Ex',340,140);text('Ey',253,44);text('AR '+ar.toFixed(3)+' dB',18,244,mint);
    g.title('Margin to target','dB');
    g.axes(['2.5','1.5','0.5','−0.5','−1.5'],['','','']);
    const y=v=>46+39*(2.5-v);
    g.path([[58,y(0)],[389,y(0)]],white,1.2,[4,4]);
    samples.forEach(([freq,a,b],i)=>{
      g.text(freq.toFixed(3),79+i*145,225,muted,13,'center');
      [3-a,-10-b].forEach((v,j)=>{
        const x=79+i*145+j*20-10,k=j?blue:mint;
        g.box(x-7,Math.min(y(0),y(v)),14,Math.abs(y(0)-y(v)),i===index?k:k+'66',k,2);
      });
    });
    g.text('AR',90,249,mint);g.text('S11',148,249,blue);g.text('Frequency (GHz)',386,249,muted,13,'right');
    return 'AR '+ar.toFixed(3)+' dB · S₁₁ '+s.toFixed(3)+' dB · '+(ar<=3&&s<=-10?'Both pass':'AR above target');
  }

  function link({title,path,text,dot,c},g,t){
    const idx=round(20*t), row=qpsk.sweep[idx];
    title('Received symbols',row.db.toFixed(1)+' dB');
    path([[65,137],[355,137]],muted,1,[4,4]);path([[210,34],[210,242]],muted,1,[4,4]);
    text('I',361,142);text('Q',220,46);
    c.save();c.beginPath();c.rect(32,32,356,210);c.clip();
    for(let i=0;i<3200;i+=2){
      const x=qpsk.sign[i]*(Math.SQRT1_2+row.sigma*qpsk.signedNoise[i]);
      const y=qpsk.sign[i+1]*(Math.SQRT1_2+row.sigma*qpsk.signedNoise[i+1]);
      const error=x*qpsk.sign[i]<0||y*qpsk.sign[i+1]<0;
      c.fillStyle=error?amber:mint+'a0';
      c.fillRect(209+77*x,136-77*y,error?3:2,error?3:2);
    }
    c.restore();
    for(const x of [-1,1])for(const y of [-1,1])dot(210+x*77/Math.SQRT2,137+y*77/Math.SQRT2,4,white,navy,1.8);
    g.title('Bit error rate','Log scale');
    g.axes(['10⁻¹','10⁻²','10⁻³','10⁻⁴','10⁻⁵','10⁻⁶'],['0','2','4','6','8','10']);
    const u=v=>(Math.log10(v)+6)/5;
    g.path(qpsk.sweep.map((v,i)=>[58+331*i/20,202-156*u(v.theory)]),mint,2);
    qpsk.sweep.forEach((v,i)=>g.dot(58+331*i/20,202-156*u(v.p),2.8,amber));
    g.marker(idx/20,[[u(row.p),amber]]);
    g.text('Theory',60,249,mint);g.text('Simulation',149,249,amber);g.text('Eb/N₀ (dB)',389,249,muted,13,'right');
    return row.db.toFixed(1)+' dB · '+row.errors.toLocaleString('en-US')+(row.errors===1?' error':' errors')+' in 200,000 bits';
  }

  function schedule({title,path,text,box,dot},g,t){
    const d=round(t*6),finish=7+Math.max(0,d-2);
    title('Dependency network','Day '+finish);
    const top=d>=2?amber:blue,lower=d<=2?mint:blue;
    [[75,top],[190,lower]].forEach(([y,color])=>{
      path([[66,130],[109,y],[289,y],[349,130]],color,2);
      dot(95,y===75?93:172,3,color);dot(322,y===75?105:157,3,color);
    });
    for(const [x,y,k,label,detail] of [[38,130,white,'Start','0 d'],[196,75,top,'Parts',(3+d)+' d'],[196,190,lower,'Frame','5 d'],[362,130,white,'Build','2 d']]){
      const w=x===196?122:x===38?70:94;
      box(x-w/2,y-26,w,51,'#103147',k,7);
      text(label,x,y-5,white,14,'center');text(detail,x,y+14,k,13,'center');
    }
    text(d===2?'Both paths drive the finish':d<2?'Frame drives the finish':'Parts drive the finish',210,247,muted,13,'center');
    g.title('Schedule','Days from start');
    const x=v=>86+v*26.3;
    for(let j=0;j<=12;j+=2){
      g.path([[x(j),43],[x(j),205]],line);g.text(j,x(j),223,muted,13,'center');
    }
    [[0,3+d,top,'Parts'],[0,5,lower,'Frame'],[finish-2,2,mint,'Build']].forEach(([a,b,k,s],i)=>{
      g.text(s,69,76+51*i,muted,13,'right');
      g.box(x(a),59+51*i,b*26.3,23,k,k,3);
    });
    g.path([[x(7),38],[x(7),201]],white,1.5,[4,4]);
    g.text('Dashed line = original finish',225,248,muted,13,'center');
    return 'Parts delay '+d+' d · Finish moves '+(finish-7)+' d';
  }

  function dispenser({title,path,dot,text,box},g,t,idx){
    const pump=idx===0?15.366:13.100,sec=t*(pump+1.3);
    title('Five-position rack','Tube '+(idx+1));
    const cx=172,cy=138;
    dot(cx,cy,98,line,'#0a1d2b');
    dot(cx,cy,89,'#558ba1','#173f51');
    dot(cx,cy,30,line,navy);dot(cx,cy,15,muted,'#234c62');
    for(let i=0;i<5;i++){
      const a=(i-idx)*tau/5,x=cx+65*cos(a),y=cy+65*sin(a);
      path([[cx+32*cos(a),cy+32*sin(a)],[x,y]],line,1.5);
      dot(x,y,21,i===idx?amber:muted,navy,1.5);
      if(i<idx||i===idx&&sec>1.3)dot(x,y,17*(i<idx?1:Math.sqrt(clamp((sec-1.3)/pump))),blue,'#246091');
      text(i+1,x,y+5,white,14,'center');
    }
    const open=sec>=.3&&sec<5.3, on=sec>=1.3&&sec<1.3+pump;
    path([[352,153],[352,137],[241,137]],on?mint:line,3,[4,4]);
    path([[352,98],[352,111],[241,131]],open?amber:line,2,[4,4]);
    box(312,64,80,34,navy,open?amber:muted);text('Gate',352,86,open?amber:muted,14,'center');
    box(312,153,80,34,navy,on?mint:muted);text('Pump',352,175,on?mint:muted,14,'center');
    g.title('Command timing',sec.toFixed(2)+' s');
    const x=s=>79+17.9*s;
    for(let i=0;i<=17;i+=4){
      g.path([[x(i),48],[x(i),207]],line);g.text(i,x(i),225,muted,13,'center');
    }
    [[.3,5.3,'Gate',amber],[1.3,pump+1.3,'Pump',mint]].forEach(([start,end,name,k],i)=>{
      const y=110+i*82;
      g.text(name,64,y-14,k,13,'right');
      g.path([[79,y],[x(start),y],[x(start),y-35],[x(end),y-35],[x(end),y],[x(17),y]],k,2.4);
    });
    g.path([[x(sec),45],[x(sec),208]],white,1.7);
    g.text('Seconds after alignment',226,249,muted,13,'center');
    return 'Tube '+(idx+1)+' · '+sec.toFixed(2)+' s · '+(sec<.3?'Settling':sec<1.3?'Gate open':on?(open?'Gate + pump':'Pump on'):'Complete');
  }

  function optical({title,path,box,text,dot},g,t){
    title('Optical path','Illustration');
    const level=x=>.06+.76*Math.exp(-(((x-.52)/.045)**2))+.016*sin(95*x)+.012*cos(59*x);
    const v=level(t);
    [[11,'Laser'],[159,'Switch'],[306,'Monitor']].forEach(([x,name],i)=>{
      box(x,88,102,89,'#0a2030','#4c7587',7);text(name,x+51,201,white,14,'center');
      if(i===0)path(series(60,j=>[x+21+j,132+15*sin(j*.27)]),mint,2);
      if(i===1){
        [-25,0,25].forEach(a=>path([[x+8,132],[x+36,132],[x+76,132+a],[x+94,132+a]],a===0?amber:line,2));
      }
      if(i===2)path(series(70,j=>[x+17+j,151-50*level(j/69)]),amber,1.8);
    });
    path([[113,132],[159,132]],mint,2.6);path([[261,132],[306,132]],amber,1+5*v);
    dot(114+44*((t*8)%1),132,3,mint);
    dot(262+42*((t*8)%1),132,2+6*v,amber);
    text('Tunable source → monitored port',210,241,muted,13,'center');
    g.title('Relative power','Synthetic trace');
    g.axes(['1','0.75','0.5','0.25','0'],['0','0.25','0.5','0.75','1']);
    g.curve(level,amber);g.marker(t,[[v,amber]]);
    g.text('Normalized time',219,249,muted,13,'center');
    return 'Time '+t.toFixed(2)+' · Relative power '+v.toFixed(3);
  }

  // report/grid.csv at kianabbasi/equity_research@218b653.
  // Each row contains cost per side, mean monthly net spread and 95% HAC limits, in bp.
  const costGrid = [
    [0,  -2.31363636, -13.97507455,  9.34780183],
    [5,  -1.55000561, -13.25620369, 10.15619247],
    [10, -0.78637486, -12.53973978, 10.96699006],
    [25,  1.50451740, -10.40449646, 13.41353126],
    [50,  5.32267116,  -6.89103411, 17.53637643]
  ];
  function equity(a,b,t) {
    const selected=round(t*(costGrid.length-1));
    const [cost,mean,lo,hi]=costGrid[selected];
    const signed=n=>(n>0?'+':'−')+Math.abs(n).toFixed(2);
    const X=x=>58+331*x/50, Y=y=>46+(6-y)*15.6;
    const zero=Y(0);
    a.title('Filtered − original',signed(mean)+' bp/month');
    a.axes(['+6','+4','+2','0','−2','−4'],['0','10','20','30','40','50']);
    const [first,last]=[costGrid[0],costGrid.at(-1)];
    const crossing=-first[1]*last[0]/(last[1]-first[1]);
    a.path([[X(0),zero],[X(0),Y(first[1])],[X(crossing),zero]],'transparent',1,[],amber+'28');
    a.path([[X(crossing),zero],[X(50),Y(last[1])],[X(50),zero]],'transparent',1,[],mint+'25');
    a.path([[58,zero],[389,zero]],muted,1.2);
    a.path([[X(cost),46],[X(cost),202]],white,1,[3,4]);
    a.path(costGrid.map(([x,y])=>[X(x),Y(y)]),mint,2.5);
    for(const [x,y] of costGrid)a.dot(X(x),Y(y),3.4,mint);
    a.mark(X(cost),Y(mean),amber);
    a.text('Cost per side · '+cost+' bp',222,249,white,14,'center');
    const Z=x=>69+320*(x+15)/35;
    b.title('95% confidence intervals','bp/month');
    b.box(10,39+selected*34,400,29,'#1a4355');
    for(let x=-15;x<=20;x+=5){
      b.path([[Z(x),40],[Z(x),205]],x===0?white:line,1,x===0?[3,3]:[]);
      b.text(String(x).replace('-','−'),Z(x),225,muted,13,'center');
    }
    costGrid.forEach(([fee,m,l,h],j)=>{
      const y=53+34*j, active=j===selected, color=active?amber:blue;
      b.text(fee+' bp',58,y+5,active?amber:muted,13,'right');
      b.path([[Z(l),y],[Z(h),y]],color,active?2.8:1.6);
      for(const bound of [l,h])b.path([[Z(bound),y-5],[Z(bound),y+5]],color,1.5);
      if(active)b.mark(Z(m),y,amber);else b.dot(Z(m),y,3.5,blue);
    });
    b.text('Filtered minus original',223,249,white,14,'center');
    return cost+' bp per side · Gap '+signed(mean)+' bp/month · 95% CI '+signed(lo)+' to '+signed(hi)+' bp';
  }

  const scenes={equity,compass,'silicon-photonics':switchModel,simulator:link,qset:radio,schedulix:schedule,dispenser,nokia:optical};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const players=[];
  function mount(el){
    const key=el.dataset.scene, isCard=el.classList.contains('card-media');
    const scene=scenes[key];
    if(!scene)return;
    if(key==='simulator'&&!qpsk){
      if(isCard) el.addEventListener('preview',()=>{
        qpsk=el.samples;
        if(qpsk)mount(el);
      },{once:true});
      return;
    }
    const left=sheet(el.querySelector('canvas'));
    const second=el.querySelectorAll('canvas')[1];
    // Older cached home pages may still contain a single preview canvas.
    const right=sheet(second||document.createElement('canvas'));
    const range=el.querySelector('input'), play=el.querySelector('button'), choice=el.querySelector('select');
    const status=el.querySelector('output');
    const max={equity:costGrid.length-1,simulator:20,schedulix:6,compass:180}[key]||360;
    let stage=Number(choice?.value??(key==='qset'?1:0));
    let step=round(max*({equity:.5,simulator:.5,schedulix:2/3,dispenser:.24,compass:.33,nokia:.52}[key]??.17));
    const initial=step;
    let active=false,visible=false,auto=!reduced.matches&&(isCard||!['simulator','equity'].includes(key)),prev=-1,raf,from,base;
    const duration=isCard?4500:key==='dispenser'?11500:8000;
    function paint(n){
      if(prev===n)return;
      step=n;prev=n;
      left.bg();right.bg();
      const description=scene(left,right,n/max,stage);
      if(!isCard){
        status.textContent=description;
        range.value=n;
        range.setAttribute('aria-valuetext',key==='qset'?'Field angle '+n+' degrees. '+description:description);
      }
    }
    function stop(){
      active=false;cancelAnimationFrame(raf);
      if(play)play.textContent=step===max?'Replay':'Play';
    }
    function frame(now){
      if(!active)return;
      if(from===undefined)from=now;
      // Give all five discrete cost assumptions equal time, including the last.
      const rate=key==='equity'?max+1:max;
      const position=base+rate*(now-from)/duration;
      const next=Math.min(max,Math.floor(position));
      paint(next);
      if(position>=rate){stop();if(isCard)paint(initial);return;}
      raf=requestAnimationFrame(frame);
    }
    function run(restart=false){
      if(active)return;
      active=true;auto=false;from=undefined;
      base=restart||step===max?0:step;
      if(play)play.textContent='Pause';
      raf=requestAnimationFrame(frame);
    }
    if(!isCard){
      range.max=max;
      range.addEventListener('input',()=>{auto=false;paint(range.valueAsNumber);stop();});
      play.addEventListener('click',()=>active?stop():run(key==='equity'));
      choice?.addEventListener('change',()=>{stage=Number(choice.value);prev=-1;paint(step);});
    }else{
      const a=el.closest('a');
      const restart=()=>{if(!reduced.matches && !document.body.classList.contains('show-assets'))run(true);};
      a.addEventListener('pointerenter',restart);
      a.addEventListener('focus',restart);
      el.addEventListener('preview',()=>{auto=!reduced.matches;});
    }
    paint(step);el.classList.add('ready');
    const update=()=>{
      if(!visible||document.hidden||isCard&&document.body.classList.contains('show-assets')){stop();if(isCard)paint(initial);}
      else if(auto&&!reduced.matches)run(true);
    };
    players.push({update,stop});
    if('IntersectionObserver' in window){
      new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting && entry.intersectionRatio>=.2;update();
      },{threshold:[0,.2]}).observe(el);
    }
  }
  document.querySelectorAll('[data-scene]').forEach(mount);
  const toggle=document.querySelector('.views');
  if(toggle){
    toggle.hidden=false;
    toggle.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
      toggle.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      document.body.classList.toggle('show-assets',b.value==='assets');
      if(b.value==='motion'){
        document.querySelectorAll('.feature:not([hidden]) .card-media').forEach(el=>el.dispatchEvent(new Event('preview')));
      }
      players.forEach(p=>p.update());
    }));
  }
  document.addEventListener('visibilitychange',()=>players.forEach(p=>p.update()));
  reduced.addEventListener('change',()=>players.forEach(p=>p.stop()));
})();

// The antenna viewer cycles through 72 actual KiCad renders, 5° apart.
(() => {
  const viewer=document.querySelector('.board-view');
  if(!viewer)return;
  const display=viewer.querySelector('canvas'),c=display.getContext('2d');
  const range=viewer.querySelector('input'),angle=viewer.querySelector('output');
  const atlas=new Image();
  function show() {
    const i=+range.value;
    c.clearRect(0,0,720,432);
    c.drawImage(atlas,i%8*720,Math.floor(i/8)*432,720,432,0,0,720,432);
    angle.textContent=(i*5)+'°';
    range.setAttribute('aria-valuetext',angle.textContent);
  }
  atlas.onload=()=>{
    viewer.classList.add('ready');show();
    range.addEventListener('input',show);
    let start,frame;
    display.addEventListener('pointerdown',e=>{
      start=e.clientX;frame=+range.value;display.setPointerCapture(e.pointerId);
    });
    display.addEventListener('pointermove',e=>{
      if(!display.hasPointerCapture(e.pointerId))return;
      range.value=((frame+Math.round((e.clientX-start)*72/display.clientWidth))%72+72)%72;show();
    });
  };
  atlas.src='../assets/qset/rotation.webp';
})();

// Full-size inspection of existing design exports and photographs.
(() => {
  const links=Array.from(document.querySelectorAll('.evidence-figure > a, .intro figure > a, .closeup, .mask > a, a.enlarge')).filter(a=>a.querySelector('img'));
  if(!links.length||typeof HTMLDialogElement==='undefined')return;
  const dialog=document.createElement('dialog');
  dialog.className='loupe';
  dialog.setAttribute('aria-label','Figure viewer');
  dialog.innerHTML='<div class="loupe-bar"><a rel="noopener" target="_blank">Original ↗</a><button type="button" autofocus>Close ×</button></div><div class="window"><img alt=""></div><div class="photo-title"></div>';
  document.body.append(dialog);
  const image=dialog.querySelector('img');
  const pane=dialog.querySelector('.window');
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
  image.onclick=()=>image.classList.toggle('full-size');
  links.forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.button!==0)return;
    const source=a.querySelector('img');
    e.preventDefault();image.classList.remove('full-size');
    image.src=source.src;image.alt=source.alt;
    dialog.querySelector('a').href=a.href;
    dialog.querySelector('.photo-title').textContent=source.alt;
    dialog.showModal();pane.scrollTop=0;pane.scrollLeft=0;
  }));
})();
