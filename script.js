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

// Summarize links use the address of this page
const url = encodeURIComponent(location.href.split('#')[0]);
const ask = encodeURIComponent('Summarize this article: ') + url;
$('[data-ai=chatgpt]').href = 'https://chatgpt.com/?q=' + ask;
$('[data-ai=claude]').href = 'https://claude.ai/new?q=' + ask;
$('[data-ai=gemini]').href = 'https://gemini.google.com/app';
$('[data-ai=perplexity]').href = 'https://www.perplexity.ai/search?q=' + ask;

// Forms are a demo: nothing is sent anywhere
$$('form').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  $('[role=status]', f).textContent = 'This is a demo page: the form is not sent.';
}));

// Prototype only: element names from the design system on the corner of each block.
// The switch in the bottom left corner shows and hides them.
[
  ['.hero .wrap', 'Hero'],
  ['.toc', 'Contents'],
  ['.ai', 'Summarize with AI'],
  ['.product', 'Product card'],
  ['.google', 'Preferred source'],
  ['.card.tone.grey:has(.panel > .big)', 'Highlight, text'],
  ['.card.tone.grey:has(.marks)', 'Highlight, list'],
  ['.key', 'Key takeaways'],
  ['.ticks', 'Bulleted list'],
  ['.triggers', 'Automation triggers', '.fit'],
  ['.wide', 'Wide table'],
  ['.card.note', 'Note'],
  ['.mail', 'Email report', '.fit'],
  ['.tags', 'Tags'],
  ['.good, .bad', 'Pros and cons'],
  ['.compact', 'Compact banner'],
  ['.chat', 'Team chat', '.fit'],
  ['.look', 'How it looks in actiTIME'],
  ['.steps', 'Numbered list'],
  ['.review', 'Customer review'],
  ['.video', 'Video cover', '.fit'],
  ['.card.banner', 'Large banner'],
  ['.formula', 'Formula'],
  ['.calc', 'Calculator'],
  ['.faq', 'FAQ'],
  ['.author', 'Author'],
  ['.final', 'Final form'],
  ['.related', 'Related articles'],
].forEach(([selector, name, outer]) => $$(selector).forEach((el, i) => {
  let box = outer ? el.closest(outer) : el;
  // Lists and blocks that clip their content get a wrapper, so the name stays visible
  if (box.matches('ul, ol, .fit, .wide, .banner')) {
    const wrapper = document.createElement('div');
    box.before(wrapper);
    wrapper.append(box);
    box = wrapper;
  }
  box.classList.add('named');
  const pill = document.createElement('span');
  pill.className = 'el-name';
  pill.setAttribute('aria-hidden', 'true');
  pill.textContent = selector.includes('.big') && i === 0 ? 'Lead paragraph' : name;
  box.append(pill);
}));

const names = document.createElement('button');
names.type = 'button';
names.className = 'names-switch';
names.setAttribute('role', 'switch');
names.textContent = 'Element names';
function showNames(on) {
  document.body.classList.toggle('no-names', !on);
  names.setAttribute('aria-checked', on);
  try { localStorage.setItem('element-names', on ? 'on' : 'off'); } catch {}
}
let saved = null;
try { saved = localStorage.getItem('element-names'); } catch {}
showNames(saved !== 'off');
names.addEventListener('click', () => showNames(document.body.classList.contains('no-names')));
document.body.append(names);
