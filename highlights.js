(() => {
  const index = document.querySelector('.work-index');
  if (!index) return;
  const topics = document.querySelector('.topics');
  const filters = Array.from(topics.querySelectorAll('[data-topic]'));
  const note = document.querySelector('.selection-note');
  const projects = Array.from(index.querySelectorAll('.pick'), button => ({
    button,
    panel: document.getElementById(button.getAttribute('aria-controls')),
    areas: button.dataset.topics.split(' ')
  }));
  // Build a compact gallery from the same titles and tools as the case studies.
  const collection=document.querySelector('.collection');
  const art={equity:'equity-risk.svg',simulator:'iq.svg',dispenser:'dispenser-prototype.jpg'};
  for (const project of projects){
    const {button,panel}=project;
    const tile=document.createElement('a');
    tile.href=panel.querySelector('h3 a').href;
    const pic=panel.querySelector('.card-image').cloneNode();
    const id=panel.id.slice(8);
    if(art[id])pic.src='./assets/'+art[id];
    pic.alt='';
    const title=document.createElement('strong');
    title.textContent=button.querySelector('b').textContent;
    const methods=document.createElement('small');
    methods.textContent=Array.from(panel.querySelectorAll('.methods-used li'),li=>li.textContent).join(' · ');
    const frame=document.createElement('div');
    frame.className=id;
    frame.append(pic);
    tile.append(frame,title,methods);
    collection.append(tile);
    project.tile=tile;
  }
  document.querySelectorAll('.views button').forEach(b=>b.addEventListener('click',()=>{
    const gallery=b.value==='gallery';
    collection.hidden=!gallery;
    index.hidden=gallery;
    note.textContent=gallery?visible.length+' projects in gallery':current?.button.querySelector('b').textContent||'Project list';
  }));
  const matching = topic => projects.filter(p => topic === 'all' || p.areas.includes(topic));
  let visible = projects;
  let current;
  const mobile = matchMedia('(max-width:850px)');
  mobile.addEventListener('change', () => {
    if (!mobile.matches && !current) select(visible[0]);
  });

  function select(project, announce = true) {
    for (const {button, panel} of projects) {
      const active = panel === project.panel;
      panel.hidden = !active;
      button.setAttribute('aria-expanded', String(active));
    }
    if (current !== project) project.panel.querySelector('.card-media').dispatchEvent(new Event('preview'));
    current = project;
    if (announce) note.textContent = visible.length + ' projects. Showing ' + project.panel.querySelector('h3').textContent + '.';
  }

  for (const filter of filters) {
    const matches = matching(filter.dataset.topic);
    filter.querySelector('span').textContent = matches.length;
    filter.addEventListener('click', () => {
      visible = matches;
      for (const item of filters) item.setAttribute('aria-pressed', String(item === filter));
      for (const project of projects) project.tile.hidden = project.button.hidden = !visible.includes(project);
      select(visible.includes(current) ? current : visible[0],collection.hidden);
      if(!collection.hidden)note.textContent=visible.length+" projects in gallery";
    });
  }
  for (const project of projects) {
    const {button} = project;
    button.hidden = false;
    button.addEventListener('click', () => {
      if (mobile.matches && current === project) {
        button.setAttribute('aria-expanded', 'false');
        project.panel.hidden = true;
        current = null;
        note.textContent = 'Project summary closed.';
        return;
      }
      select(project);
      if (mobile.matches) button.scrollIntoView({block:'start'});
    });
    button.addEventListener('keydown', event => {
      const i = visible.indexOf(project);
      const n = visible.length;
      const next = {ArrowDown:(i + 1) % n, ArrowUp:(i + n - 1) % n, Home:0, End:n - 1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      visible[next].button.focus();
      select(visible[next]);
    });
  }
  index.style.setProperty('--study-count', projects.length);
  index.classList.add('enhanced');
  topics.hidden = false;
  const key=new URLSearchParams(location.search).get('project');
  const initial=projects.find(p=>p.panel.id==='feature-'+key);
  select(initial||projects[0], false);
  if(initial && mobile.matches && location.hash==='#projects'){
    window.addEventListener('load',()=>requestAnimationFrame(()=>initial.button.scrollIntoView({block:'start'})),{once:true});
  }
})();
