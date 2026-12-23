// node --test. ZINE_SOURCE=<approved text of issue 0.7> also turns on the word-for-word check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import vm from 'node:vm';

const ROOT = import.meta.dirname;
const SITE = 'https://temperature-07.github.io/';
const PAGES = ['index.html', 'about.html', 'issues/0.7/index.html'];
const read = p => readFileSync(join(ROOT, p), 'utf8');
const attrs = (html, name) => [...html.matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map(m => m[1]);
const meta = (html, key) => html.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]+)"`))?.[1];
const fileFor = path => (path === '' || path.endsWith('/') ? `${path}index.html` : path);
const exists = path => existsSync(join(ROOT, path)) && statSync(join(ROOT, path)).isFile();

test('internal links and images exist', () => {
  for (const page of PAGES) {
    for (const url of [...attrs(read(page), 'href'), ...attrs(read(page), 'src')]) {
      if (/^(https?:|mailto:|#)/.test(url)) continue;
      const target = relative(ROOT, join(ROOT, dirname(page), url.split('#')[0]));
      const path = url.split('#')[0].endsWith('/') ? fileFor(target ? `${target}/` : '') : target;
      assert.ok(exists(path), `${page} → ${url}`);
    }
  }
});

test('no third-party requests in the pages', () => {
  for (const page of PAGES) {
    const html = read(page);
    for (const url of [...attrs(html, 'src'), ...[...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m => m[1])]) {
      assert.doesNotMatch(url, /^(https?:)?\/\//, `${page} → ${url}`);
    }
    assert.match(html, /<script src="[./]*analytics\.js" defer><\/script>/, page);
  }
  const css = read('style.css');
  assert.doesNotMatch(css, /@import/);
  for (const [, url] of css.matchAll(/url\(["']?([^"')]+)/g)) assert.ok(!/^(https?:)?\/\//.test(url) && exists(url), `style.css → ${url}`);
});

test('every page can be shared', () => {
  for (const page of PAGES) {
    const html = read(page);
    assert.match(html, /<title>[^<]+<\/title>/, page);
    for (const key of ['description', 'og:title', 'og:description', 'og:image']) assert.ok(meta(html, key), `${page} ${key}`);
    assert.ok(meta(html, 'og:image').startsWith(SITE) && exists(meta(html, 'og:image').slice(SITE.length)), page);
  }
});

test('every page has a viewport, lang="en" and "Made with AI."', () => {
  for (const page of PAGES) {
    assert.match(read(page), /<html lang="en">/, page);
    assert.ok(meta(read(page), 'viewport'), page);
    assert.match(read(page), /Made with AI\./, page);
  }
});

test('every image has alt text', () => {
  for (const page of PAGES) {
    for (const [img] of read(page).matchAll(/<img[^>]*>/g)) {
      assert.match(img, /\salt="[^"]+"/, page);
      if (img.includes('covers/0.7.jpg')) assert.match(img, /No belongs to me.*Not a real interviewer/s, page);
    }
  }
});

test('feed links are absolute and exist', () => {
  const urls = [...read('feed.xml').matchAll(/<(?:link|guid)[^>]*>([^<]+)</g)].map(m => m[1]);
  assert.ok(urls.length >= 3);
  for (const url of urls) assert.ok(url.startsWith(SITE) && exists(fileFor(url.slice(SITE.length))), url);
});

test('every page has the icon for tabs and home screens', () => {
  for (const page of PAGES) for (const rel of ['icon', 'apple-touch-icon']) assert.match(read(page), new RegExp(`<link rel="${rel}" href="[./]*icon\\.png">`), page);
});

test('GoatCounter loads only when a site code is set', () => {
  const run = code => {
    const added = [];
    const document = { createElement: () => ({ dataset: {} }), head: { append: el => added.push(el) } };
    vm.runInNewContext(read('analytics.js').replace(/const GOATCOUNTER_CODE = '[^']*'/, `const GOATCOUNTER_CODE = '${code}'`), { document });
    return added;
  };
  assert.equal(run('').length, 0);
  const [script] = run('zine');
  assert.equal(script.dataset.goatcounter, 'https://zine.goatcounter.com/count');
  assert.equal(script.src, 'https://gc.zgo.at/count.js');
});

test('light/dark: follows the system, the button overrides it, the choice is kept', () => {
  for (const page of PAGES) assert.match(read(page), /<script src="[./]*theme\.js"><\/script>/, page);
  const load = ({ systemDark, stored, blocked }) => {
    const store = { ...(stored && { theme: stored }) };
    const deny = () => { throw new Error('storage blocked'); };
    const added = [];
    const button = { addEventListener: (event, fn) => { if (event === 'click') button.click = fn; } };
    const document = {
      documentElement: { dataset: {} },
      addEventListener: (event, fn) => { if (event === 'DOMContentLoaded') fn(); },
      createElement: tag => { assert.equal(tag, 'button'); return button; },
      querySelector: selector => { assert.equal(selector, 'nav'); return { append: el => added.push(el) }; },
    };
    vm.runInNewContext(read('theme.js'), {
      document,
      matchMedia: () => ({ matches: systemDark, addEventListener() {} }),
      localStorage: blocked ? { getItem: deny, setItem: deny } : { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    });
    assert.deepEqual(added, [button]);
    return { button, store, theme: () => document.documentElement.dataset.theme };
  };
  const system = load({ systemDark: true });
  assert.equal(system.theme(), undefined);
  assert.equal(system.button.textContent, 'Light mode');
  system.button.click();
  assert.equal(system.theme(), 'light');
  assert.equal(system.store.theme, 'light');
  assert.equal(system.button.textContent, 'Dark mode');
  assert.equal(load({ systemDark: false, stored: 'dark' }).theme(), 'dark');
  assert.equal(load({ systemDark: false, stored: 'junk' }).theme(), undefined);
  const blocked = load({ systemDark: false, blocked: true });
  blocked.button.click();
  assert.equal(blocked.theme(), 'dark');
});

test('dark colours are the same by system setting and by button, and need no light-dark()', () => {
  const css = read('style.css');
  assert.doesNotMatch(css, /light-dark\(/);
  const bySystem = css.match(/@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme="light"\]\) \{([^}]*)\}/);
  const byButton = css.match(/\n:root\[data-theme="dark"\] \{([^}]*)\}/);
  assert.ok(bySystem && byButton);
  const flat = s => s.replace(/\s+/g, ' ').trim();
  assert.equal(flat(bySystem[1]), flat(byButton[1]));
  for (const name of ['--bg', '--text', '--dots', '--block']) assert.ok(byButton[1].includes(`${name}:`), name);
});

test('issue 0.7 is word for word', { skip: !process.env.ZINE_SOURCE && 'ZINE_SOURCE not set' }, () => {
  const squash = s => s.replace(/\s+/g, ' ').trim();
  const article = read('issues/0.7/index.html').match(/<article>([\s\S]*)<\/article>/)[1]
    .replace(/<[^>]+>/g, ' ').replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
  assert.equal(squash(article), squash(readFileSync(process.env.ZINE_SOURCE, 'utf8')));
});
