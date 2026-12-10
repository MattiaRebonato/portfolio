import { projects, showProjects, skills, socials, profilePhoto, cvUrl } from './content.js';
import { observeContent, initMotion, typeRole, animateProjectFilter } from './motion.js';

const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;
if (showProjects && projects.length) {
  for (const template of document.querySelectorAll('template[data-projects]')) {
    template.replaceWith(template.content);
  }
}
const dialog = $('#detail');
const dictionaries = new Map();
let language,
  strings,
  filter = 'all',
  selectedProject;
const supported = ['it', 'en'];
// Resolve relative to the published repository, including GitHub Pages subpaths.
const siteUrl = new URL('./', document.baseURI);
document.querySelector('[rel="canonical"]').href = siteUrl.href;
document.querySelector('[property="og:url"]').content = siteUrl.href;
for (const meta of document.querySelectorAll('[property="og:image"],[name="twitter:image"]')) {
  meta.content = new URL('assets/social-preview.png', siteUrl).href;
}
function readPreference(key) {
  try {
    return localStorage.getItem('mr-' + key);
  } catch {
    return null;
  }
}
function remember(key, value) {
  try {
    localStorage.setItem('mr-' + key, value);
  } catch {
    /* Optional storage. */
  }
}
function element(tag, className = '') {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}
function label(tag, key, className = '') {
  const node = element(tag, className);
  node.dataset.i18n = key;
  node.textContent = strings[key];
  return node;
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  svg.setAttribute('class', 'icon');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', './assets/icons.svg#' + name);
  svg.append(use);
  return svg;
}
function setAction(node, key) {
  node.dataset.label = key;
  node.setAttribute('aria-label', strings[key]);
  node.title = strings[key];
}
function setLink(node, url, key) {
  node.href = url;
  if (url === '#') {
    node.setAttribute('aria-disabled', 'true');
    node.setAttribute('aria-label', strings[key] + ' · ' + strings.unavailable);
    node.title = node.getAttribute('aria-label');
  } else {
    node.removeAttribute('aria-disabled');
    node.target = '_blank';
    node.rel = 'noopener noreferrer';
    setAction(node, key);
  }
}
function renderSkills() {
  $('#skill-grid').replaceChildren(
    ...skills.map((item, index) => {
      const card = element('article', 'skill');
      card.style.setProperty('--delay', index * 0.06 + 's');
      const head = element('div', 'skill-head');
      const badge = element('span', 'skill-icon');
      badge.setAttribute('aria-hidden', 'true');
      badge.append(item.icon ? icon(item.icon) : item.glyph);
      head.append(badge, label('h3', item.id));
      card.append(head, label('p', item.body));
      return card;
    }),
  );
}
function tags(item) {
  const row = element('div', 'tags');
  row.append(...item.tags.map((tag) => label('span', tag, 'tag')));
  return row;
}
function preview(item) {
  const img = element('img');
  Object.assign(img, { src: item.image, alt: strings[item.alt], width: 640, height: 320, loading: 'lazy' });
  img.dataset.alt = item.alt;
  return img;
}
function renderDetails(item) {
  selectedProject = item;
  const body = element('div', 'detail-info');
  const title = label('h2', item.title);
  title.id = 'detail-title';
  const links = element('div', 'detail-links');
  for (const key of ['github', 'demo']) {
    const link = label('a', key, 'text-btn');
    link.prepend(icon(key === 'github' ? 'github' : 'external'));
    setLink(link, item[key], key);
    links.append(link);
  }
  body.append(label('p', 'featured', 'eyebrow'), title, tags(item), label('p', item.detail), links);
  $('#detail-body').replaceChildren(preview(item), body);
}
function renderProjects() {
  $('#project-grid').replaceChildren(
    ...projects.map((item, index) => {
      const card = element('article', 'project');
      card.dataset.tags = item.tags.join(' ');
      card.hidden = filter !== 'all' && !item.tags.includes(filter);
      card.style.setProperty('--delay', index * 0.05 + 's');
      const body = element('div', 'project-body');
      const button = label('button', 'details', 'text-btn');
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-label', strings.details + ' · ' + strings[item.title]);
      button.append(icon('layers'));
      button.addEventListener('click', () => {
        const bounds = card.getBoundingClientRect();
        const dx = (bounds.left + bounds.width / 2 - innerWidth / 2) * 0.14;
        const dy = (bounds.top + bounds.height / 2 - innerHeight / 2) * 0.14;
        dialog.style.setProperty('--from-x', Math.max(-65, Math.min(65, dx)) + 'px');
        dialog.style.setProperty('--from-y', Math.max(-44, Math.min(44, dy)) + 'px');
        renderDetails(item);
        dialog.showModal();
        $('#close').focus();
      });
      body.append(tags(item), label('h3', item.title), label('p', item.description), button);
      const cover = element('div', 'project-preview');
      cover.append(preview(item));
      card.append(cover, body);
      return card;
    }),
  );
}
function renderFilters() {
  const filtersEl = $('#filters');
  filtersEl.hidden = projects.length <= 1;
  if (filtersEl.hidden) {
    filtersEl.replaceChildren();
    return;
  }
  const items = new Set(['all', ...projects.flatMap((item) => item.tags)]);
  filtersEl.replaceChildren(
    ...Array.from(items, (tag) => {
      const button = label('button', tag);
      button.dataset.tag = tag;
      button.setAttribute('aria-pressed', String(tag === filter));
      button.addEventListener('click', () => {
        if (filter === tag) return;
        filter = tag;
        $('#filters [aria-pressed="true"]').setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', 'true');
        animateProjectFilter($('#project-grid'), tag);
      });
      return button;
    }),
  );
}
function toggleMenu(open) {
  $('#nav').classList.toggle('open', open);
  $('#menu').setAttribute('aria-expanded', String(open));
  setAction($('#menu'), open ? 'closeMenu' : 'openMenu');
}
function updateThemeLabel() {
  const dark = root.dataset.theme === 'dark';
  setAction($('#theme'), dark ? 'light' : 'dark');
  $('meta[name="theme-color"]').content = dark ? '#0b0d12' : '#f7f8fc';
}
function transitionPage() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $('main').animate([{ opacity: 0.8 }, { opacity: 1 }], { duration: 190 });
}
function applyLanguage(code) {
  language = code;
  strings = dictionaries.get(code);
  root.lang = code;
  document.title = strings.title;
  for (const key of ['title', 'description']) {
    document
      .querySelectorAll('[name="twitter:' + key + '"],[property="og:' + key + '"],[name="' + key + '"]')
      .forEach((meta) => (meta.content = strings[key]));
  }
  $('[property="og:locale"]').content = code === 'it' ? 'it_IT' : 'en_US';
  document.querySelectorAll('[data-i18n]').forEach((node) => (node.textContent = strings[node.dataset.i18n]));
  document.querySelectorAll('[data-alt]').forEach((node) => (node.alt = strings[node.dataset.alt]));
  document.querySelectorAll('[data-label]').forEach((node) => setAction(node, node.dataset.label));
  document
    .querySelectorAll('[data-social]')
    .forEach((node) => setLink(node, socials[node.dataset.social], node.dataset.social));
  const cvLink = $('[data-cv]');
  if (cvLink) {
    setLink(cvLink, cvUrl || '#', 'cv');
    if (cvUrl && cvUrl !== '#') cvLink.setAttribute('download', '');
    else cvLink.removeAttribute('download');
  }
  $('#language span').textContent = code.toUpperCase();
  $('#feedback').textContent = '';
  updateThemeLabel();
  const programmingLanguages = skills.filter(skill => skill.programmingLanguage);
  $('#profile-stack').textContent = programmingLanguages.map(skill => strings[skill.id]).join(' · ');
  if (!$('#skill-grid').childElementCount) renderSkills();
  if (dialog) {
    renderFilters();
    renderProjects();
    if (dialog.open) renderDetails(selectedProject);
  }
  observeContent();
  typeRole($('.role [data-i18n]'), strings.role);
}
async function loadLanguage(code) {
  const response = await fetch(new URL('../i18n/' + code + '.json', import.meta.url));
  if (!response.ok) throw new Error('Translation file: ' + response.status);
  dictionaries.set(code, await response.json());
}
const saved = readPreference('lang');
const preferred = navigator.language.toLowerCase().split('-')[0];
const initial = supported.includes(saved) ? saved : supported.includes(preferred) ? preferred : 'it';
await loadLanguage(initial);
if (profilePhoto) {
  const img = element('img');
  Object.assign(img, { src: profilePhoto, width: 45, height: 45, loading: 'lazy' });
  img.dataset.alt = 'profileAlt';
  $('#avatar').replaceChildren(img);
}
$('#year').textContent = new Date().getFullYear();
$('[data-count="languages"]').textContent = skills.filter(skill => skill.programmingLanguage).length;
applyLanguage(initial);
initMotion();
$('#language').addEventListener('click', async () => {
  const next = language === 'it' ? 'en' : 'it';
  if (!dictionaries.has(next)) await loadLanguage(next);
  applyLanguage(next);
  remember('lang', next);
  transitionPage();
});
$('#theme').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  remember('theme', root.dataset.theme);
  updateThemeLabel();
  transitionPage();
});
$('#menu').addEventListener('click', () => toggleMenu(!$('#nav').classList.contains('open')));
document.addEventListener('click', (event) => {
  if (event.target.closest('a[aria-disabled="true"]')) event.preventDefault();
  if (!event.target.closest('#menu') && $('#nav').classList.contains('open')) toggleMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && $('#nav').classList.contains('open')) {
    toggleMenu(false);
    $('#menu').focus();
  }
});
matchMedia('(min-width:761px)').addEventListener('change', () => toggleMenu(false));
$('#close')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
$('#copy').addEventListener('click', async () => {
  const button = $('#copy');
  const address = $('.email-box a');
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    $('#feedback').textContent = strings.copied;
    button.classList.add('copied');
    setTimeout(() => button.classList.remove('copied'), 1600);
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $('#feedback').textContent = strings.copyFail;
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('#feedback').animate([{ opacity: 0 }, { opacity: 1 }], 180);
});
