(() => {
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  if('IntersectionObserver' in window && motion.matches){
    const reveal=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        reveal.unobserve(entry.target);
        if(motion.matches)entry.target.animate([{opacity:.45,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
      }
    },{threshold:.08});
    document.querySelectorAll('.skill-grid>div,.roles article,.evidence-figure,.comparison,.case-body .stats,.project-heading').forEach(el=>reveal.observe(el));
  }
  const series=Array.from(document.querySelectorAll('.track .series'));
  document.querySelectorAll('.track .key span').forEach((label,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=label.textContent;
    button.title='Highlight '+label.textContent+' or restore all lines';
    button.setAttribute('aria-pressed','false');
    label.replaceWith(button);
    button.addEventListener('click',()=>{
      const reset=button.getAttribute('aria-pressed')==='true';
      series.forEach((line,j)=>line.classList.toggle('dim',!reset&&i!==j));
      document.querySelectorAll('.track button').forEach(b=>b.setAttribute('aria-pressed',String(!reset&&b===button)));
    });
  });
  const nav=document.querySelector('.toc,.section-links');
  if(!nav)return;
  const menu=nav.querySelector('details');
  document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
  menu.addEventListener('keydown',e=>{
    if(e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}
  });
  const links=Array.from(nav.querySelectorAll('.wrap a[href^="#"]'));
  let last;
  function highlight(){
    nav.style.setProperty("--progress",Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
    const active=links.filter(a=>document.getElementById(a.hash.slice(1))?.getBoundingClientRect().top<=115).pop();
    if(active===last)return;
    last?.removeAttribute('aria-current');
    active?.setAttribute('aria-current','location');
    if(active)active.parentElement.scrollLeft=active.offsetLeft-links[0].offsetLeft-40;
    last=active;
  }
  addEventListener('scroll',highlight,{passive:true});highlight();
  const panel=document.querySelector('.comparison');
  if(!panel)return;
  const select=panel.querySelector('select');
  const rows=Array.from(document.querySelectorAll('#benchmarks tbody tr'));
  const bars=rows.map(row=>{
    const bar=document.createElement('div');
    bar.className='measure';
    bar.innerHTML='<span></span><i><b></b></i><strong></strong>';
    bar.firstChild.textContent=row.cells[0].textContent;
    panel.querySelector('.measures').append(bar);
    return bar;
  });
  function compare(){
    const column=select.selectedIndex+1;
    const values=rows.map(row=>row.cells[column].textContent);
    const sizes=values.map(s=>Math.abs(parseFloat(s.replace('−','-'))));
    bars.forEach((bar,i)=>{
      bar.lastChild.textContent=values[i];
      bar.querySelector('b').style.width=100*sizes[i]/Math.max(...sizes)+'%';
    });
    panel.querySelector('output').textContent=select.selectedOptions[0].dataset.note;
  }
  select.addEventListener('change',compare);compare();panel.hidden=false;
})();

(() => {
  const control=document.querySelector('.plates');
  if(!control)return;
  const figures=control.parentElement.querySelectorAll('figure');
  const buttons=control.querySelectorAll('button');
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    figures.forEach((f,j)=>f.hidden=i!==j);
  }));
  control.hidden=false;
})();
