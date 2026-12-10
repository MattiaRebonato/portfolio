const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pointer = matchMedia('(hover: hover) and (pointer: fine)');
const observed = new WeakSet();
const revealThreshold = 0.18;
const reveal = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (!isIntersecting || intersectionRatio < revealThreshold) continue;
      reveal.unobserve(target);
      target.classList.remove('before-reveal');
      if (reduced.matches) continue;
      target.classList.add('entered');
      target.querySelectorAll('[data-count]').forEach(countUp);
    }
  },
  { threshold: revealThreshold, rootMargin: '0px 0px -28px 0px' },
);

export function observeContent() {
  const selector = '.about-story > *, .profile-card, .section > h2, .section-intro, .skill, .timeline li, .placement, .project, .contact-box';
  for (const node of document.querySelectorAll(selector)) {
    if (observed.has(node)) continue;
    observed.add(node);
    if (!reduced.matches) node.classList.add('before-reveal');
    reveal.observe(node);
  }
}

function countUp(node) {
  const end = Number(node.textContent);
  const start = performance.now();
  function frame(now) {
    const progress = reduced.matches ? 1 : Math.min(1, (now - start) / 650);
    node.textContent = Math.round(progress * end);
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// Use layout coordinates so an interrupted animation never changes the next destination.
export function animateProjectFilter(grid, tag) {
  const cards = Array.from(grid.children);
  const before = new Map(
    cards.filter((card) => !card.hidden).map((card) => [card, { x: card.offsetLeft, y: card.offsetTop }]),
  );
  cards.forEach((card) => {
    card.getAnimations().forEach((animation) => animation.cancel());
    card.hidden = tag !== 'all' && !card.dataset.tags.split(' ').includes(tag);
  });
  if (reduced.matches) return;
  for (const card of cards.filter((card) => !card.hidden)) {
    const previous = before.get(card);
    const x = previous ? previous.x - card.offsetLeft : 0;
    const y = previous ? previous.y - card.offsetTop : 12;
    if (previous && !x && !y) continue;
    card.animate(
      [
        { translate: x + 'px ' + y + 'px', opacity: previous ? 1 : 0 },
        { translate: '0px 0px', opacity: 1 },
      ],
      { duration: 390, easing: 'cubic-bezier(.16,1,.3,1)' },
    );
  }
}

function initScene() {
  const hero = document.querySelector('.hero');
  const scene = hero.querySelector('.core');
  const javaChip = hero.querySelector('.java-chip');
  const cChip = hero.querySelector('.c-chip');
  const control = hero.querySelector('.scene-control');
  let visible = true,
    paused = false,
    frame = 0;
  let targetX = 0,
    targetY = 0,
    currX = 0,
    currY = 0;

  function step() {
    frame = 0;
    if (hero.hasAttribute('data-still')) {
      scene.style.removeProperty('transform');
      javaChip?.style.removeProperty('transform');
      cChip?.style.removeProperty('transform');
      currX = currY = targetX = targetY = 0;
      return;
    }
    currX += (targetX - currX) * 0.14;
    currY += (targetY - currY) * 0.14;
    scene.style.transform =
      'rotateX(' + (-currY * 10).toFixed(2) + 'deg) rotateY(' + (currX * 15).toFixed(2) + 'deg)';
    if (javaChip) {
      javaChip.style.transform =
        'translate3d(' + (-currX * 12).toFixed(2) + 'px,' + (-currY * 10).toFixed(2) + 'px,0) rotate(-5deg)';
    }
    if (cChip) {
      cChip.style.transform =
        'translate3d(' + (currX * 10).toFixed(2) + 'px,' + (currY * 8).toFixed(2) + 'px,0) rotate(5deg)';
    }
    if (Math.abs(targetX - currX) > 0.002 || Math.abs(targetY - currY) > 0.002) {
      frame = requestAnimationFrame(step);
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(step);
  }
  function center() {
    targetX = 0;
    targetY = 0;
    schedule();
  }
  function updatePlayback() {
    const still = paused || !visible || document.hidden || reduced.matches;
    hero.toggleAttribute('data-still', still);
    if (still) {
      cancelAnimationFrame(frame);
      frame = 0;
      scene.style.removeProperty('transform');
      javaChip?.style.removeProperty('transform');
      cChip?.style.removeProperty('transform');
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }).observe(hero);
  control.addEventListener('click', () => {
    paused = !paused;
    control.setAttribute('aria-pressed', String(paused));
    updatePlayback();
  });
  hero.addEventListener(
    'pointermove',
    (event) => {
      if (hero.hasAttribute('data-still') || !pointer.matches || event.pointerType !== 'mouse') return;
      const bounds = hero.getBoundingClientRect();
      targetX = (event.clientX - bounds.left) / bounds.width - 0.5;
      targetY = (event.clientY - bounds.top) / bounds.height - 0.5;
      schedule();
    },
    { passive: true },
  );
  hero.addEventListener('pointerleave', center);
  window.addEventListener('blur', center);
  document.addEventListener('visibilitychange', updatePlayback);
  reduced.addEventListener('change', updatePlayback);
  updatePlayback();
}

export function typeRole(node, text) {
  if (reduced.matches) return;
  // Keep the full accessible name and reserve every glyph's width during typing.
  node.setAttribute('aria-label', text);
  node.setAttribute('role', 'img');
  const letters = Array.from(text, (character, index) => {
    const letter = document.createElement('span');
    letter.textContent = character === ' ' ? '\u00a0' : character;
    letter.setAttribute('aria-hidden', 'true');
    letter.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 1,
      delay: 120 + 28 * index,
      fill: 'backwards',
    });
    return letter;
  });
  node.replaceChildren(...letters);
}

function initScroll() {
  const header = document.querySelector('.site-header');
  const links = Array.from(document.querySelectorAll('#nav a'));
  const sections = links.map((link) => document.querySelector(link.hash));
  const progress = document.querySelector('.progress');
  let scheduled = false;
  function paint() {
    scheduled = false;
    header?.classList.toggle('scrolled', scrollY > 24);
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
    let index = sections.findLastIndex(
      (section) => section.getBoundingClientRect().top <= Math.min(innerHeight * 0.36, 200),
    );
    if (scrollY + 2 >= max && max > 0) index = links.length - 1;
    links.forEach((link, i) => {
      link.classList.toggle('active', index === i);
      if (index === i) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  const schedule = () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(paint);
    }
  };
  document.addEventListener('scroll', schedule, { passive: true });
  new ResizeObserver(schedule).observe(document.body);
  window.addEventListener('resize', schedule);
  paint();
}

function initPointer() {
  const cursor = document.querySelector('.cursor');
  let current,
    frameId,
    x = 0,
    y = 0,
    px = 0,
    py = 0;
  function clearTarget() {
    if (!current) return;
    current.style.removeProperty('transform');
    current.style.removeProperty('--gx');
    current.style.removeProperty('--gy');
    current = null;
  }
  function stop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    cursor.style.opacity = 0;
    cursor.classList.remove('active', 'pressed');
    clearTarget();
  }
  function paint() {
    if (reduced.matches || !pointer.matches) {
      stop();
      return;
    }
    px += (x - px) * 0.32;
    py += (y - py) * 0.32;
    cursor.style.transform = 'translate3d(' + (px - 7) + 'px,' + (py - 7) + 'px,0)';
    if (current) {
      const rect = current.getBoundingClientRect();
      const dx = (x - rect.left) / rect.width - 0.5;
      const dy = (y - rect.top) / rect.height - 0.5;
      if (current.classList.contains('btn')) {
        current.style.transform = 'translate(' + dx * 6 + 'px,' + dy * 6 + 'px)';
      } else {
        current.style.transform =
          'perspective(1000px) rotateX(' + -dy * 3.5 + 'deg) rotateY(' + dx * 3.5 + 'deg)';
        current.style.setProperty('--gx', x - rect.left - 120 + 'px');
        current.style.setProperty('--gy', y - rect.top - 120 + 'px');
      }
    }
    frameId = Math.abs(px - x) + Math.abs(py - y) > 0.7 ? requestAnimationFrame(paint) : 0;
  }
  document.addEventListener(
    'pointermove',
    (event) => {
      if (reduced.matches || !pointer.matches || event.pointerType !== 'mouse') return;
      x = event.clientX;
      y = event.clientY;
      if (cursor.style.opacity !== '1') {
        px = x;
        py = y;
        cursor.style.opacity = 1;
      }
      const interactive = event.target.closest('a,button,.skill,.project,.profile-card,.placement');
      cursor.classList.toggle('active', Boolean(interactive));
      const target = event.target.closest('.btn,.skill,.project,.profile-card,.placement');
      if (target !== current) {
        clearTarget();
        current = target;
      }
      if (!frameId) frameId = requestAnimationFrame(paint);
    },
    { passive: true },
  );
  document.addEventListener('pointerdown', () => cursor.classList.add('pressed'), { passive: true });
  document.addEventListener('pointerup', () => cursor.classList.remove('pressed'), { passive: true });
  document.documentElement.addEventListener('pointerleave', stop);
  window.addEventListener('blur', stop);
  reduced.addEventListener('change', stop);
}

function initHeroZoom() {
  const hero = document.querySelector('.hero');
  const about = document.querySelector('#about');
  const header = document.querySelector('.site-header');
  const scrollHint = document.querySelector('.scroll-hint');
  if (!hero || !about) return;

  let animating = false;
  let touchStartY = 0;

  function glideTo(targetY, duration = 850) {
    const startY = scrollY;
    const distance = targetY - startY;
    const startTime = performance.now();
    const html = document.documentElement;
    const prevBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';

    function frame(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - t, 4);
      window.scrollTo(0, startY + distance * ease);
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        html.style.scrollBehavior = prevBehavior;
        hero.classList.remove('zooming');
        animating = false;
      }
    }
    requestAnimationFrame(frame);
  }

  function triggerZoom() {
    if (animating || reduced.matches) return;
    animating = true;
    hero.classList.add('zooming');
    const headerHeight = header ? header.offsetHeight : 72;
    const targetY = Math.max(0, about.getBoundingClientRect().top + scrollY - headerHeight - 8);
    glideTo(targetY, 850);
  }

  window.addEventListener(
    'wheel',
    (event) => {
      if (reduced.matches) return;
      if (animating) {
        event.preventDefault();
        return;
      }
      if (scrollY < 60 && event.deltaY > 4) {
        event.preventDefault();
        triggerZoom();
      }
    },
    { passive: false },
  );

  window.addEventListener(
    'touchstart',
    (event) => {
      touchStartY = event.touches[0]?.clientY ?? 0;
    },
    { passive: true },
  );

  window.addEventListener(
    'touchmove',
    (event) => {
      if (reduced.matches) return;
      if (animating) {
        event.preventDefault();
        return;
      }
      const currentY = event.touches[0]?.clientY ?? touchStartY;
      if (scrollY < 60 && touchStartY - currentY > 18) {
        event.preventDefault();
        triggerZoom();
      }
    },
    { passive: false },
  );

  scrollHint?.addEventListener('click', (event) => {
    if (reduced.matches) return;
    event.preventDefault();
    triggerZoom();
  });
}

export function initMotion() {
  const loader = document.querySelector('.loader');
  // Retire the splash after its first run, including when motion preferences change.
  Promise.allSettled(loader.getAnimations().map((animation) => animation.finished)).then(() =>
    loader.remove(),
  );
  initScene();
  initHeroZoom();
  initScroll();
  initPointer();
  observeContent();
}
