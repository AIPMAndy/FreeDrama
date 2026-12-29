const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {plan} = require('../workflow-core');

const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const base = 'https://aipmandy.github.io/FreeDrama/';
const guide = read('llms.txt');

test('the site map, normal HTML and reading guide describe the same five pages', () => {
  const urls = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  assert.equal(new Set(urls).size, 5);
  for (const file of ['index.html', 'studio.html', 'queue.html', 'workflow.html', 'guide.html']) {
    const url = file === 'index.html' ? base : base + file;
    assert.ok(urls.includes(url), url);
    const page = read(file);
    assert.equal((page.match(/<h1\b/g) || []).length, 1);
    assert.ok(page.includes('rel="canonical" href="' + url + '"'));
    assert.ok(page.includes('href="' + base + 'llms.txt"'));
    const data = JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.equal(data.url, url);
    assert.equal(data.name, page.match(/<title>(.*?)<\/title>/s)[1]);
    assert.equal(data.description, page.match(/name="description" content="([^"]+)"/)[1]);
    assert.ok(guide.includes('[' + data.name + '](' + url + ') ' + data.description), file);
  }
});

test('the read-only sample fits the planner and links to real reference sections', () => {
  const sample = JSON.parse(guide.match(/~~~json\s*([\s\S]*?)~~~/)[1]);
  assert.equal(sample.read_only, true);
  const {seconds, ratio, shot_seconds: times} = sample.input;
  assert.ok(times.length && times.every(s => Number.isFinite(s) && s > 0));
  assert.equal(times.reduce((a,b) => a+b, 0), seconds);
  const p = plan({duration: seconds, ratio, shots: times.length});
  assert.equal(p.shots, sample.expected.shots);
  assert.equal(p.duration, sample.expected.seconds);
  assert.equal(p.ratio, ratio);
  for (const link of [sample.page, ...sample.sources]) {
    assert.ok(link.startsWith(base));
    const [file, fragment] = link.slice(base.length).split('#');
    const page = read(file || 'index.html');
    if (fragment) assert.ok(page.includes('id="' + fragment + '"'), link);
  }
});
