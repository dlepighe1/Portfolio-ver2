/*
 * Behaviour for the project page, without React so the site and the lab share it: the entrance,
 * number count-up, sliders, info pop-ups, and the Brief's colour light on touch screens. Without it everything is
 * still readable: numbers show their final value and the sliders scroll by hand.
 */
const AUTO_MS = 4000;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export function mountProjectPage(root: HTMLElement): () => void {
  const stop = new AbortController();
  const { signal } = stop;
  const undo: (() => void)[] = [];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!calm) entrance(root, countUp(root, signal, undo), undo);
  root.querySelectorAll<HTMLElement>('[data-slider]').forEach((el) => slider(el, calm, signal, undo));
  infoTips(root, calm, signal, undo);

  // no hover on touch screens: light the card that is in the middle of the screen
  if (matchMedia('(hover: none)').matches) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-lit', e.isIntersecting)), { rootMargin: '-45% 0px -45% 0px' });
    root.querySelectorAll('.pd-lit').forEach((c) => io.observe(c));
    undo.push(() => io.disconnect());
  }
  return () => { stop.abort(); undo.forEach((f) => f()); };
}

/**
 * The page's entrance: the cover rises and its picture settles, then everything on screen follows
 * one by one from the top; the rest does the same as it is scrolled to. Each piece fades itself and
 * never a parent of glass (that would grey the glass). The one exception is the cover, whose glass
 * button only ever shows the cover behind it.
 */
const PIECES = '.pd-res,.pd-side>.pd-c,.pd-sec>h2,.pd-body .pd-c,.pd-steps,.pd-steps li,.is-images,.pd-cite,.is-results>:is(.pd-arrow,.pd-ctrl),.pd-more>h2,.pd-card';

function entrance(root: HTMLElement, shown: () => void, undo: (() => void)[]) {
  const anims = new Map<Element, Animation>();
  const timers = new Set<number>();
  const add = (el: Element | null, from: Keyframe, opts: KeyframeAnimationOptions = {}) => {
    if (!el) return null;
    // only the start is given: every piece ends in its own normal style
    const a = el.animate([{ ...from, offset: 0 }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards', ...opts });
    anims.set(el, a);
    return a;
  };
  const rise = (y: number): Keyframe => ({ opacity: 0, transform: `translateY(${y}px)` });

  const hero = root.querySelector('.pd-hero');
  if (hero) {
    add(hero, rise(48));
    add(hero.querySelector('img'), { transform: 'scale(1.14)' }, { duration: 1800 });
    add(hero.querySelector('.pd-back'), { opacity: 0, transform: 'translateX(-16px)' }, { delay: 350 });
    hero.querySelectorAll('.pd-tags li').forEach((li, i) => add(li, rise(16), { delay: 300 + i * 60 }));
    add(hero.querySelector('h1:not([aria-label])'), rise(36), { delay: 260 }); // the site animates its title word by word
  }

  let next = performance.now() + 480; // the rest waits for the cover
  const io = new IntersectionObserver((entries) => {
    next = Math.min(next, performance.now() + 480); // a fast scroll never builds up a queue
    entries.filter((e) => e.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach(({ target }) => {
        io.unobserve(target);
        const now = performance.now(), at = Math.max(now, next);
        next = at + 90;
        const id = window.setTimeout(() => {
          timers.delete(id);
          target.removeAttribute('data-wait');
          anims.get(target)?.play();
          shown();
        }, at - now);
        timers.add(id);
      });
  }, { rootMargin: '0px 0px -10% 0px' });
  root.querySelectorAll<HTMLElement>(PIECES).forEach((el) => {
    const strip = el.matches('.pd-met') && el.closest('.pd-strip');
    // results further along the slider only slide
    if (strip && el.getBoundingClientRect().left >= strip.getBoundingClientRect().right - 1) return;
    const from = el.matches('.pd-arrow,.pd-ctrl') ? { opacity: 0 } : rise(strip ? 28 : el.matches('h2,li') ? 28 : 48);
    add(el, from)!.pause();
    el.setAttribute('data-wait', '');
    io.observe(el);
  });
  const all = () => { io.disconnect(); timers.forEach(clearTimeout); anims.forEach((a, el) => { a.cancel(); el.removeAttribute('data-wait'); }); };
  addEventListener('beforeprint', all);
  undo.push(() => { all(); removeEventListener('beforeprint', all); });
}

/** Counts the first number in each result from 0 when it comes into view ("p ≈ 0.99", "3,833", "1 of 4"). */
function countUp(root: HTMLElement, signal: AbortSignal, undo: (() => void)[]) {
  const run = new Map<HTMLElement, () => void>(); // numbers still waiting to be seen
  let queued = 0;
  const check = () => {
    queued = 0;
    run.forEach((start, el) => {
      const b = el.getBoundingClientRect(), clip = el.closest('.pd-strip')?.getBoundingClientRect();
      const x = b.left + b.width / 2, y = b.top + b.height / 2;
      if (el.closest('[data-wait]') || y < 0 || y > innerHeight || (clip && (x < clip.left || x > clip.right))) return;
      run.delete(el);
      start();
    });
  };
  const queue = () => { if (run.size && !queued) queued = requestAnimationFrame(check); };
  root.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const node = el.firstChild as Text | null;
    const end = el.dataset.count!;
    const m = end.match(/\d[\d,]*(\.\d+)?/);
    if (!node || !m) return;
    const target = Number(m[0].replace(/,/g, ''));
    const digits = m[1] ? m[1].length - 1 : 0;
    const show = (v: number) => {
      node.data = end.replace(m[0], v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: m[0].includes(',') }));
    };
    let raf = 0;
    el.style.minWidth = `${el.offsetWidth}px`; // the unit beside it stays put
    show(0);
    run.set(el, () => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / 1400);
        if (t < 1) { show(target * (1 - (1 - t) ** 4)); raf = requestAnimationFrame(tick); }
        else { node.data = end; el.style.minWidth = ''; }
      };
      raf = requestAnimationFrame(tick);
    });
    undo.push(() => { cancelAnimationFrame(raf); node.data = end; el.style.minWidth = ''; });
  });
  document.addEventListener('scroll', queue, { capture: true, passive: true, signal });
  addEventListener('resize', queue, { signal });
  undo.push(() => cancelAnimationFrame(queued));
  queue();
  return queue;
}

function slider(el: HTMLElement, calm: boolean, signal: AbortSignal, undo: (() => void)[]) {
  const strip = el.querySelector<HTMLElement>('.pd-strip')!;
  const slides = Array.from(strip.children) as HTMLElement[];
  const [prev, next] = Array.from(el.querySelectorAll<HTMLButtonElement>('[data-step]'));
  const dots = el.querySelector<HTMLElement>('.pd-dots')!;
  const play = el.querySelector<HTMLButtonElement>('.pd-play');
  const images = el.dataset.slider === 'images';
  let stride = 1, stops = 1, at = 0, aim = 0, heights: number[] = [], raf = 0;

  const paint = () => {
    const pos = Math.min(slides.length - 1, Math.max(0, strip.scrollLeft / stride));
    at = Math.min(stops - 1, Math.round(pos));
    if (!raf) aim = at;
    const lock = (b: HTMLButtonElement, off: boolean) => {
      if (off && document.activeElement === b) strip.focus({ preventScroll: true });
      b.disabled = off;
    };
    lock(prev, aim === 0);
    lock(next, aim === stops - 1);
    dots.querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', i === at));
    if (!images) return;
    const i = Math.floor(pos), f = pos - i;
    strip.style.height = `${heights[i] + ((heights[i + 1] ?? heights[i]) - heights[i]) * f}px`;
    slides.forEach((s, k) => { s.style.opacity = String(1 - 0.7 * Math.min(1, Math.abs(k - pos))); });
  };
  const measure = () => {
    if (!strip.clientWidth) return;
    stride = slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : strip.clientWidth;
    stops = slides.length - Math.max(1, Math.round(strip.clientWidth / stride)) + 1;
    heights = slides.map((s) => s.offsetHeight);
    el.toggleAttribute('data-single', stops < 2);
    if (dots.childElementCount !== stops) dots.replaceChildren(...Array.from({ length: Math.max(1, stops) }, () => document.createElement('i')));
    // arrows keep one height for the whole slider, so they never move away from the pointer
    const mids = slides.map((s) => { const shot = s.querySelector<HTMLElement>('.pd-shot'); return shot ? shot.offsetTop - s.offsetTop + shot.offsetHeight / 2 : s.offsetHeight / 2; });
    const mid = images ? Math.min(mids.reduce((a, b) => a + b, 0) / mids.length, Math.min(...heights) - 30) : mids[0];
    el.style.setProperty('--mid', `${strip.offsetTop + mid}px`);
    paint();
  };
  const halt = () => { cancelAnimationFrame(raf); raf = 0; strip.style.scrollSnapType = ''; };
  const go = (to: number) => {
    aim = Math.max(0, Math.min(stops - 1, to));
    const from = strip.scrollLeft, dist = aim * stride - from, t0 = performance.now();
    cancelAnimationFrame(raf);
    if (calm) { raf = 0; strip.scrollLeft = aim * stride; paint(); return; }
    strip.style.scrollSnapType = 'none';
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / 750);
      strip.scrollLeft = from + dist * ease(t);
      if (t < 1) { raf = requestAnimationFrame(tick); return; }
      halt();
      paint();
    };
    raf = requestAnimationFrame(tick);
  };

  // images move on by themselves until the reader takes over
  let auto = !!play && !calm, over = false, seen = false, timer = 0;
  const schedule = () => {
    clearTimeout(timer);
    play?.setAttribute('aria-label', auto ? 'Pause slideshow' : 'Play slideshow');
    el.toggleAttribute('data-playing', auto);
    if (auto && seen && !over && stops > 1) timer = window.setTimeout(() => { if (!document.hidden) go(at === stops - 1 ? 0 : at + 1); schedule(); }, AUTO_MS);
  };
  const manual = () => { if (auto) { auto = false; schedule(); } };
  if (play) {
    play.addEventListener('click', () => { auto = !auto; if (auto) over = false; schedule(); }, { signal });
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { over = true; schedule(); } }, { signal });
    el.addEventListener('pointerleave', () => { over = false; schedule(); }, { signal });
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; schedule(); }, { threshold: 0.7 });
    io.observe(el);
    undo.push(() => { io.disconnect(); clearTimeout(timer); });
    schedule();
  }

  const step = (d: number) => { manual(); go(aim + d); };
  prev.addEventListener('click', () => step(-1), { signal });
  next.addEventListener('click', () => step(1), { signal });
  strip.addEventListener('keydown', (e) => {
    if (e.target !== strip || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    e.preventDefault();
    step(e.key === 'ArrowRight' ? 1 : -1);
  }, { signal });
  strip.addEventListener('pointerdown', () => { halt(); manual(); }, { signal });
  strip.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { halt(); manual(); } }, { signal, passive: true });
  strip.addEventListener('scroll', paint, { signal, passive: true });
  const ro = new ResizeObserver(measure);
  [el, ...slides].forEach((s) => ro.observe(s));
  undo.push(() => { ro.disconnect(); halt(); });
  measure();
}

type Tip = { tip: HTMLElement; btn: HTMLElement; anchor: HTMLElement; anim: Animation; closing: boolean; below: boolean; x: number; y: number };

/**
 * Pop-ups that slide out of their button, down when they open below it and up when they open above,
 * and slide back the same way. They are placed before the first frame is drawn, and follow the
 * button until it has moved away.
 */
function infoTips(root: HTMLElement, calm: boolean, signal: AbortSignal, undo: (() => void)[]) {
  const live = new Map<HTMLElement, Tip>();
  const gap = 10;
  const place = (t: Tip) => {
    const b = t.anchor.getBoundingClientRect(), w = t.tip.offsetWidth;
    t.tip.style.left = `${Math.max(16, Math.min(innerWidth - w - 16, b.left + b.width / 2 - w / 2))}px`;
    t.tip.style.top = `${t.below ? b.bottom + gap : b.top - t.tip.offsetHeight - gap}px`;
    return b;
  };
  const turn = (t: Tip, closing: boolean) => { if (t.closing !== closing) { t.closing = closing; t.anim.reverse(); } };
  const closeAll = (except?: HTMLElement) => live.forEach((t) => { if (t.btn !== except) turn(t, true); });
  const open = (btn: HTMLElement) => {
    const tip = btn.nextElementSibling as HTMLElement;
    const anchor = btn.closest<HTMLElement>('[data-anchor]') ?? btn;
    tip.showPopover();
    const b = anchor.getBoundingClientRect(), h = tip.offsetHeight + gap + 16;
    const below = b.bottom + h < innerHeight || b.top < h;
    const from = calm ? 'none' : `translateY(${below ? -22 : 22}px) scale(.97)`;
    tip.style.transformOrigin = below ? '50% 0' : '50% 100%';
    const anim = tip.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: calm ? 1 : 280, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'both' });
    const t: Tip = { tip, btn, anchor, anim, closing: false, below, x: b.left, y: b.top };
    anim.onfinish = () => { if (t.closing) { live.delete(btn); anim.cancel(); tip.hidePopover(); } };
    live.set(btn, t);
    place(t);
  };
  root.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[popovertarget]');
    if (!btn) return;
    e.preventDefault(); // the browser's own toggle would show it before it is placed
    closeAll(btn);
    const t = live.get(btn);
    if (t) turn(t, !t.closing); else open(btn);
  }, { signal });
  document.addEventListener('pointerdown', (e) => {
    live.forEach((t) => { if (!t.tip.contains(e.target as Node) && !t.btn.contains(e.target as Node)) turn(t, true); });
  }, { signal });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); }, { signal });
  root.addEventListener('focusout', (e) => {
    const t = live.get(e.target as HTMLElement);
    if (t && e.relatedTarget && !t.tip.contains(e.relatedTarget as Node)) turn(t, true);
  }, { signal });
  document.addEventListener('scroll', () => live.forEach((t) => {
    const b = place(t);
    if (Math.abs(b.left - t.x) > 60 || Math.abs(b.top - t.y) > 60) turn(t, true);
  }), { capture: true, passive: true, signal });
  addEventListener('resize', () => closeAll(), { signal });
  undo.push(() => live.forEach((t) => { t.anim.cancel(); if (t.tip.isConnected) t.tip.hidePopover(); }));
}
