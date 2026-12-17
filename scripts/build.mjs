// Fills the marked regions of index.html from profile.json.
// Usage: node scripts/build.mjs          rewrite index.html
//        node scripts/build.mjs --check  exit 1 if index.html is out of date
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const htmlPath = root + 'index.html';
const p = JSON.parse(readFileSync(root + 'profile.json', 'utf8'));

const required = ['name', 'headline', 'summary', 'about', 'links', 'experience', 'education', 'projects', 'oss', 'writing', 'site'];
const missing = required.filter((k) => p[k] === undefined);
if (missing.length) throw new Error('profile.json is missing: ' + missing.join(', '));

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bold = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const range = (a, b) => [a, b].filter(Boolean).join(' – ');
const prNumber = (url) => url.split('/').pop();

const icons = {
  linkedin: '<svg viewBox="0 0 30 30" aria-hidden="true" focusable="false"><path fill="currentColor" fill-rule="evenodd" d="M3 0h24a3 3 0 0 1 3 3v24a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3Zm3.8 11.6V24h3.9V11.6H6.8Zm1.95-6.2a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Zm4.1 6.2V24h3.9v-6.1c0-1.6.3-3.2 2.3-3.2s2 1.9 2 3.3v6h3.9v-6.8c0-3.4-.7-5.9-4.7-5.9-1.9 0-3.2 1-3.7 2h-.05v-1.7h-3.65Z"/></svg>',
  github: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
  medium: '<svg viewBox="0 0 1043.63 592.71" aria-hidden="true" focusable="false"><path fill="currentColor" d="M588.67 296.36c0 163.67-131.78 296.35-294.33 296.35S0 460 0 296.36 131.78 0 294.34 0s294.33 132.69 294.33 296.36M911.56 296.36c0 154.06-65.89 279-147.17 279s-147.17-124.94-147.17-279 65.88-279 147.16-279 147.17 124.9 147.17 279M1043.63 296.36c0 138-23.17 249.94-51.76 249.94s-51.75-111.91-51.75-249.94 23.17-249.94 51.75-249.94 51.76 111.9 51.76 249.94"/></svg>',
};
const labels = { linkedin: 'LinkedIn', github: 'GitHub', medium: 'Medium' };
const L = p.links;
const has = (k) => Boolean(L[k]);
const mail = L.email ? 'mailto:' + L.email : '';

const regions = {
  head: () => [
    `<title>${esc(p.site.title)}</title>`,
    `<meta name="description" content="${esc(p.site.description)}">`,
  ],
  lede: () => [`<p class="lede abs"><strong>${esc(p.headline)}</strong> ${esc(p.summary)}</p>`],
  'footer-tagline': () => [`<p class="tagline abs">${esc(p.site.footer_tagline)}</p>`],
  'footer-contact': () => [
    ...['linkedin', 'medium', 'github'].filter(has).map((k) => `<li><a href="${esc(L[k])}">${labels[k]}</a></li>`),
    ...(mail ? [`<li><a href="${esc(mail)}">Email</a></li>`] : []),
  ],
  legal: () => [`<p class="legal abs">© 2026 ${esc(p.name)}</p>`],
  socials: () => ['linkedin', 'github', 'medium'].filter(has)
    .map((k) => `<a href="${esc(L[k])}" aria-label="${labels[k]}">${icons[k]}</a>`),
  about: () => [
    `<p class="lead">${esc(p.tagline)}</p>`,
    ...p.about.map((para) => `<p class="body">${bold(para)}</p>`),
  ],
  projects: () => p.projects.flatMap((x) => [
    `<a class="card" href="${esc(x.url)}" target="_blank" rel="noopener">`,
    `  <span class="tag">${esc(x.tag)}</span>`,
    `  <h3>${esc(x.name)}</h3>`,
    `  <p>${esc(x.line)}</p>`,
    `  <span class="go">${esc(x.kind)}</span><span class="view">${esc(x.cta || 'View project →')}</span>`,
    `</a>`,
  ]),
  'oss-lead': () => [`<p class="lead">${esc(p.site.oss_lead)}</p>`],
  oss: () => p.oss.map((x) => {
    const n = prNumber(x.pr);
    const badge = `https://img.shields.io/github/pulls/detail/state/${x.repo}/${n}?label=&style=flat-square`;
    return `<li><a href="${esc(x.pr)}"><span>${esc(x.line)}</span><span class="meta">${esc(x.label || x.repo.split('/')[1])} #${n} <img class="prstate" src="${esc(badge)}" alt="status" height="16" loading="lazy"></span></a></li>`;
  }),
  writing: () => p.writing.map((x) => `<li><a href="${esc(x.url)}"><span>${esc(x.title)}</span><span class="meta">${esc(x.where)}</span></a></li>`),
  experience: () => p.experience.flatMap((x) => [
    `<div class="entry">`,
    `  <h3>${esc([x.title, x.org].filter(Boolean).join(', '))}</h3>`,
    `  <p class="where">${esc([range(x.start, x.end), x.location].filter(Boolean).join(' · '))}</p>`,
    ...(x.bullets || []).map((b) => `  <p class="body">${esc(b)}</p>`),
    `</div>`,
  ]),
  education: () => p.education.flatMap((x) => [
    `<div class="entry">`,
    `  <h3>${esc(x.degree)}</h3>`,
    `  <p class="where">${esc([x.school, range(x.start, x.end)].filter(Boolean).join(' · '))}</p>`,
    `</div>`,
  ]),
  contact: () => [
    `<p class="lead">${esc(p.site.contact_lead)}</p>`,
    `<div class="links">`,
    ...['linkedin', 'github', 'medium'].filter(has).map((k) => `  <a href="${esc(L[k])}">${labels[k]}</a>`),
    ...(mail ? [`  <a href="${esc(mail)}">Email</a>`] : []),
    `</div>`,
  ],
};

const before = readFileSync(htmlPath, 'utf8');
const seen = new Set();
const after = before.replace(
  /^([ \t]*)<!-- profile:([\w-]+) -->\n[\s\S]*?^[ \t]*<!-- \/profile:\2 -->$/gm,
  (_, indent, key) => {
    if (!regions[key]) throw new Error('Unknown region in index.html: ' + key);
    seen.add(key);
    const body = regions[key]().map((line) => indent + line).join('\n');
    return `${indent}<!-- profile:${key} -->\n${body}${body ? '\n' : ''}${indent}<!-- /profile:${key} -->`;
  },
);
const unused = Object.keys(regions).filter((k) => !seen.has(k));
if (unused.length) throw new Error('index.html has no markers for: ' + unused.join(', '));

if (process.argv.includes('--check')) {
  if (after !== before) { console.error('index.html is out of date: run node scripts/build.mjs'); process.exit(1); }
  console.log('index.html matches profile.json');
} else {
  writeFileSync(htmlPath, after);
  console.log(after === before ? 'index.html already up to date' : 'index.html rebuilt from profile.json');
}
