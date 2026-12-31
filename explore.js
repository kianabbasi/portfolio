(() => {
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
