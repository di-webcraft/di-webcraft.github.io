const gallery = document.querySelector('.gallery');
const panels = [...document.querySelectorAll('.panel')];
const toggle = document.querySelector('.submenu-toggle');
const portfolioToggle = document.querySelector('.portfolio-toggle');
const keepPortfolioOpen = /^\/(?:wedding_video|wedding_photo|wedding_photo_book|graduation_photo_book)\.htm$/.test(location.pathname);
const navigation = document.querySelector('.menuHolder');
const navToggle = document.querySelector('.nav-toggle');
function setNavigation(opened) {
  navigation?.classList.toggle('is-nav-open',opened);
  navToggle?.setAttribute('aria-expanded',String(opened));
  navToggle?.setAttribute('aria-label',opened ? 'Закрыть меню' : 'Открыть меню');
  if(!opened) setMenu(false);
}
navToggle?.addEventListener('click',()=>setNavigation(navToggle.getAttribute('aria-expanded') !== 'true'));
navigation?.addEventListener('click',event=>{if(event.target.closest('a')) setNavigation(false);});
document.addEventListener('click',event=>{if(navigation && !navigation.contains(event.target))setNavigation(false);});
const mobileNavigation = window.matchMedia('(max-width: 760px)');
const headerContacts = document.querySelector('.headerHolder .followHolder');
const contactsSlot = navigation?.querySelector('.menu-contacts');
function placeHeaderContacts() {
  if(!headerContacts || !contactsSlot) return;
  const destination = mobileNavigation.matches ? contactsSlot : document.querySelector('.headerHolder');
  destination.append(headerContacts);
}
placeHeaderContacts();
mobileNavigation.addEventListener('change',()=>{
  setNavigation(false);
  placeHeaderContacts();
});
function setMenu(opened) {
  opened = opened || keepPortfolioOpen;
  toggle?.setAttribute('aria-expanded', String(opened));
  portfolioToggle?.setAttribute('aria-expanded', String(opened));
  toggle?.closest('li').classList.toggle('is-open', opened);
}
const submenuParent = toggle?.closest('li');
submenuParent?.addEventListener('focusout',event=>{if(!submenuParent.contains(event.relatedTarget))setMenu(false);});
document.addEventListener('click',event=>{if(submenuParent&&!submenuParent.contains(event.target))setMenu(false);});
const togglePortfolio = () => setMenu(toggle.getAttribute('aria-expanded') !== 'true');
toggle?.addEventListener('click',togglePortfolio);
portfolioToggle?.addEventListener('click',togglePortfolio);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if(navToggle?.getAttribute('aria-expanded') === 'true') {
      setNavigation(false);
      navToggle.focus();
    }
    setMenu(false);
  }
});
function showPanel() {
  const id = location.hash.replace(/^#!\//, '') || 'pageGallery';
  const selected = panels.find(panel => panel.id === id);
  panels.forEach(panel => { panel.hidden = panel !== selected; });
  gallery?.classList.toggle('behind-panel', Boolean(selected));
  if (gallery) gallery.inert = Boolean(selected);
  document.querySelectorAll('.mText').forEach(link => {
    if (link.hash === '#!/' + (selected?.id || 'pageGallery') || link.dataset.section === (selected?.id || 'pageGallery')) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  setMenu(false);
}
window.addEventListener('hashchange', showPanel);
showPanel();
if (gallery) {
  let columns = [...gallery.querySelectorAll('.gallery-column')];
  const links = [...gallery.querySelectorAll('.gallery-item')];
  let sequence = JSON.parse(gallery.dataset.sequence);
  const track = gallery.querySelector('.gallery-track');
  const videoLoop = links.length > 0 && links.every(link=>link.dataset.kind === 'video');
  if(videoLoop) {
    // Repeat the four videos through full three-row columns, including the seam.
    const start = links.indexOf(columns[sequence[0]].querySelector('.gallery-item'));
    columns = links.map((_,columnIndex)=>{
      const column = document.createElement('div');
      column.className = 'gallery-column';
      for(let row=0;row<3;row++) column.append(links[(start+columnIndex*3+row)%links.length].cloneNode(true));
      return column;
    });
    sequence = columns.map((_,i)=>i);
    track.replaceChildren(...columns);
  } else if(links.length) {
    // Fill partial tail columns from the start of the loop, without inventing missing files.
    columns.forEach(column=>{
      column.querySelectorAll('.missing-material').forEach(item=>item.remove());
      const items = [...column.querySelectorAll('.gallery-item')];
      let next = items.length ? links.findIndex(link=>link.href === items.at(-1).href)+1 : 0;
      for(let row=items.length;row<3;row++) column.append(links[next++ % links.length].cloneNode(true));
    });
  }
  let current = 0;
  let slideAnimation;
  const fullColumns = columns;
  const fullSequence = sequence;
  const compactGallery = window.matchMedia('(max-width: 375px)');
  function arrangeGallery() {
    const anchor = columns[sequence[current]].querySelector('.gallery-item')?.href;
    if(compactGallery.matches) {
      const start = Math.max(0,links.findIndex(link=>link.href === anchor));
      columns = Array.from({length: Math.ceil(links.length/2)},(_,columnIndex)=>{
        const column = document.createElement('div');
        column.className = 'gallery-column';
        for(let row=0;row<2;row++) column.append(links[(start+columnIndex*2+row)%links.length].cloneNode(true));
        return column;
      });
      sequence = columns.map((_,i)=>i);
      current = 0;
    } else {
      columns = fullColumns;
      sequence = fullSequence;
      const columnIndex = columns.findIndex(column=>[...column.querySelectorAll('.gallery-item')].some(link=>link.href === anchor));
      current = Math.max(0,sequence.indexOf(columnIndex));
    }
    track.replaceChildren(...columns);
  }
  if(compactGallery.matches) arrangeGallery();
  const dots = gallery.querySelector('.gallery-dots');
  let dotButtons;
  function buildDots() {
    dots.replaceChildren();
    dotButtons = columns.map((_,index)=>{
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'gallery-dot';
      button.setAttribute('aria-label',`Показать колонку ${index+1} из ${columns.length}`);
      button.addEventListener('click',()=>{
        if(slideAnimation || index === current) return;
        if(index === (current+1)%columns.length) step(1);
        else if(index === (current-1+columns.length)%columns.length) step(-1);
        else {current = index; renderColumns();}
      });
      dots.append(button);
      return button;
    });
  }
  buildDots();
  compactGallery.addEventListener('change',async()=>{
    if(slideAnimation) {
      const finished = slideAnimation.finished;
      slideAnimation.finish();
      await finished;
    }
    arrangeGallery();
    buildDots();
    renderColumns();
  });
  const visible = () => Number(getComputedStyle(gallery).getPropertyValue('--visible-columns'));
  function renderColumns() {
    columns.forEach((col,i) => {
      const order = (sequence.indexOf(i)-current+columns.length)%columns.length;
      col.style.order = order;
      col.inert = order >= visible();
      col.setAttribute('aria-hidden', String(order >= visible()));
    });
    gallery.querySelector('.gallery-status').textContent = `Колонка ${current+1} из ${columns.length}`;
    const firstDot = Math.max(0,Math.min(current-3,columns.length-7));
    dotButtons.forEach((button,index)=>{
      button.hidden = index < firstDot || index >= firstDot+7;
      if(index === current) button.setAttribute('aria-current','true');
      else button.removeAttribute('aria-current');
    });
    // Keep keyboard and reading order identical to the visible cyclic order.
    columns.slice().sort((a,b)=>Number(a.style.order)-Number(b.style.order)).forEach(col=>col.parentElement.append(col));
  }
  function step(delta) {
    if(slideAnimation) return;
    const next = () => {current = (current + delta + columns.length) % columns.length;};
    if(columns.length <= visible() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      next();
      renderColumns();
      return;
    }
    const width = columns[0].getBoundingClientRect().width;
    if(delta < 0) {next(); renderColumns();}
    gallery.setAttribute('aria-busy','true');
    slideAnimation = track.animate([
      {transform: `translateX(${delta < 0 ? -width : 0}px)`},
      {transform: `translateX(${delta < 0 ? 0 : -width}px)`}
    ], {duration: 250, easing: 'ease-in-out', fill: 'forwards'});
    slideAnimation.finished.then(()=>{
      if(delta > 0) next();
      renderColumns();
      slideAnimation.cancel();
      slideAnimation = undefined;
      gallery.setAttribute('aria-busy','false');
    });
  }
  gallery.querySelector('#prev').addEventListener('click',()=>step(-1));
  gallery.querySelector('#next').addEventListener('click',()=>step(1));
  gallery.addEventListener('keydown',e=>{
    if(e.target.closest('.gallery-dots')) return;
    if(e.key==='ArrowLeft') { e.preventDefault(); step(-1); }
    if(e.key==='ArrowRight') { e.preventDefault(); step(1); }
  });
  let touchStart;
  gallery.addEventListener('touchstart',e=>{ touchStart = e.changedTouches[0].clientX; },{passive:true});
  gallery.addEventListener('touchend',e=>{
    const distance = e.changedTouches[0].clientX - touchStart;
    if(Math.abs(distance)>50) step(distance<0 ? 1 : -1);
  },{passive:true});
  window.addEventListener('resize',()=>{
    if(slideAnimation) slideAnimation.finish();
    else renderColumns();
  });
  renderColumns();
  const modal = document.querySelector('.lightbox');
  const media = modal.querySelector('.modal-media');
  const caption = modal.querySelector('.modal-caption');
  let active = 0;
  let opener;
  function showMedia(index) {
    active = (index + links.length) % links.length;
    const link = links[active];
    media.replaceChildren();
    const video = link.dataset.kind === 'video';
    modal.classList.toggle('is-video',video);
    const element = document.createElement(video ? 'iframe' : 'img');
    if(video) {
      const id = new URL(link.href).searchParams.get('v');
      element.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id);
      element.title = link.getAttribute('aria-label');
      element.allowFullscreen = true;
      element.allow = 'fullscreen; picture-in-picture';
    } else {
      element.src = link.href;
      element.alt = link.getAttribute('aria-label');
    }
    if(!video && link.dataset.webp) {
      const picture = document.createElement('picture');
      picture.className = 'responsive-picture';
      const source = document.createElement('source');
      source.type = 'image/webp';
      source.srcset = link.dataset.webp;
      picture.append(source,element);
      media.append(picture);
    } else media.append(element);
    caption.textContent = `${active+1} / ${links.length}`;
  }
  gallery.addEventListener('click',e=>{
    const link = e.target.closest('.gallery-item');
    if(!link) return;
    e.preventDefault();
    opener = link;
    showMedia(links.findIndex(item=>item.href === link.href));
    modal.showModal();
  });
  modal.querySelector('.modal-close').addEventListener('click',()=>modal.close());
  modal.querySelector('.modal-prev').addEventListener('click',()=>showMedia(active-1));
  modal.querySelector('.modal-next').addEventListener('click',()=>showMedia(active+1));
  modal.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft') {e.preventDefault(); showMedia(active-1);}
    if(e.key==='ArrowRight') {e.preventDefault(); showMedia(active+1);}
  });
  modal.addEventListener('click',e=>{if(e.target===modal) { const r=modal.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close(); }});
  modal.addEventListener('close',()=>{media.replaceChildren(); opener?.focus();});
}
const form = document.querySelector('#ContactForm');
form?.addEventListener('invalid',event=>{
  const field = event.target;
  const error = document.getElementById(field.getAttribute('aria-describedby'));
  error.textContent = field.validity.valueMissing ? '*Поле обязательно для заполнения.' : field.dataset.error;
  error.hidden = false;
  field.setAttribute('aria-invalid','true');
},true);
form?.addEventListener('input',event=>{
  const field = event.target;
  if(field.validity?.valid) {
    document.getElementById(field.getAttribute('aria-describedby')).hidden = true;
    field.removeAttribute('aria-invalid');
  }
});
form?.addEventListener('submit',e=>{
  e.preventDefault();
  const status = form.querySelector('.form-status');
  status.hidden = false;
  status.textContent = 'Отправка через сайт пока не подключена. Напишите на lemkakhovka@gmail.com или позвоните по указанным телефонам. Сообщение не отправлено.';
});
form?.addEventListener('reset',()=>{
  form.querySelector('.form-status').hidden = true;
  form.querySelectorAll('.field-error').forEach(error=>{error.hidden=true;});
  form.querySelectorAll('[aria-invalid]').forEach(field=>field.removeAttribute('aria-invalid'));
});
