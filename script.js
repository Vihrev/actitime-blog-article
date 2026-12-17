const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Links that have no destination in the design stay in place
document.addEventListener('click', e => {
  if (e.target.closest('a[href="#"]')) e.preventDefault();
});

// Contents: highlight the section being read
const tocLinks = $$('.toc a');
const heads = [...new Set(tocLinks.map(a => a.hash))].map(h => $(h));
let clicked = null;
function markSection() {
  const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const passed = heads.filter(h => h.getBoundingClientRect().top < innerHeight * 0.3);
  const current = end ? heads.at(-1) : passed.at(-1) || heads[0];
  const link = clicked && clicked.hash === '#' + current.id ? clicked : tocLinks.find(a => a.hash === '#' + current.id);
  tocLinks.forEach(a => a === link ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
tocLinks.forEach(a => a.addEventListener('click', () => { clicked = a; }));
addEventListener('scroll', markSection, { passive: true });
markSection();

// Wide table: own scrollbars on top of the table, as in the design
$$('.wide').forEach(box => {
  const area = $('.scroll', box), bx = $('.bar.x', box), by = $('.bar.y', box);
  const state = {};
  function place() {
    const col = $('tbody th', area).offsetWidth, row = $('thead th', area).offsetHeight;
    const viewX = area.clientWidth - col, fullX = area.scrollWidth - col, trackX = viewX - 12;
    const viewY = area.clientHeight - row, fullY = area.scrollHeight - row, trackY = viewY - 20;
    const w = trackX * viewX / fullX, h = trackY * viewY / fullY;
    state.x = (fullX - viewX) / (trackX - w);
    state.y = (fullY - viewY) / (trackY - h);
    bx.hidden = fullX <= viewX;
    by.hidden = fullY <= viewY;
    bx.style.left = col + 7 + 'px';
    bx.style.width = w + 'px';
    by.style.height = h + 'px';
    bx.style.transform = `translateX(${area.scrollLeft / state.x || 0}px)`;
    by.style.transform = `translateY(${area.scrollTop / state.y || 0}px)`;
  }
  function drag(bar, axis) {
    bar.addEventListener('pointerdown', e => {
      e.preventDefault();
      bar.setPointerCapture(e.pointerId);
      bar.classList.add('drag');
      const key = axis === 'x' ? 'clientX' : 'clientY', prop = axis === 'x' ? 'scrollLeft' : 'scrollTop';
      const from = e[key], start = area[prop];
      const move = ev => { area[prop] = start + (ev[key] - from) * state[axis]; };
      const stop = () => {
        bar.classList.remove('drag');
        bar.removeEventListener('pointermove', move);
      };
      bar.addEventListener('pointermove', move);
      bar.addEventListener('lostpointercapture', stop, { once: true });
    });
  }
  drag(bx, 'x');
  drag(by, 'y');
  area.addEventListener('scroll', place, { passive: true });
  new ResizeObserver(place).observe(area);
});

// Illustrations are 700 px wide: scale them down on narrow screens
const fit = new ResizeObserver(list => list.forEach(({ target }) => {
  target.firstElementChild.style.zoom = Math.min(1, target.clientWidth / 700);
}));
$$('.fit').forEach(el => fit.observe(el));

// Calculator: people × hours a week × 52 weeks × hourly rate
const calc = $('.calc');
const num = name => Math.max(0, parseFloat($(`[name=${name}]`, calc).value.replace(',', '.')) || 0);
function count() {
  const hours = num('people') * num('hours') * 52;
  $('.sum', calc).textContent = '$' + Math.round(hours * num('rate')).toLocaleString('en-US') + ' a year';
  $('.hours', calc).textContent = Math.round(hours).toLocaleString('en-US');
  $('.star', calc).hidden = $('[name=hours]', calc).value !== '3';
}
calc.addEventListener('input', count);
count();

// Summarize and share links use the address of this page
const url = encodeURIComponent(location.href.split('#')[0]);
const ask = encodeURIComponent('Summarize this article: ') + url;
$('[data-ai=chatgpt]').href = 'https://chatgpt.com/?q=' + ask;
$('[data-ai=claude]').href = 'https://claude.ai/new?q=' + ask;
$('[data-ai=gemini]').href = 'https://gemini.google.com/app';
$('[data-ai=perplexity]').href = 'https://www.perplexity.ai/search?q=' + ask;
$('[data-share=linkedin]').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + url;
$('[data-share=x]').href = 'https://x.com/intent/post?url=' + url;
$('[data-share=facebook]').href = 'https://www.facebook.com/sharer/sharer.php?u=' + url;
$('[data-share=copy]').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(location.href.split('#')[0]); b.textContent = 'Copied'; }
  catch { b.textContent = 'Not copied'; }
  setTimeout(() => { b.textContent = 'Copy link'; }, 1600);
});

// Forms are a demo: nothing is sent anywhere
$$('form').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  $('[role=status]', f).textContent = 'This is a demo page: the form is not sent.';
}));
