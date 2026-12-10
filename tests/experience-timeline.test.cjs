const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const section = html.slice(html.indexOf('<section id="experience"'), html.indexOf('<!-- RESUME -->'));
const cards = [...section.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)];

test('all jobs are visible in newest-first order without carousel state', () => {
  assert.deepEqual(cards.map(([, attributes]) => attributes.match(/id="([^"]+)"/)[1]), [
    'experience-panel-data-science',
    'experience-panel-sql-ta',
    'experience-panel-career-center',
    'experience-panel-fabricator',
  ]);
  assert.doesNotMatch(section, /role="(?:tab|tabpanel|tablist)"|\binert\b|\bhidden\b/);
  for (const [, attributes, content] of cards) {
    const headingId = attributes.match(/aria-labelledby="([^"]+)"/)[1];
    assert.ok(content.includes(`id="${headingId}"`));
    assert.match(content, /class="work-card-heading"/);
    assert.match(content, /class="work-card-dates"/);
    assert.match(content, /class="work-card-company/);
    assert.match(content, /class="work-card-gallery"/);
    assert.match(content, /class="work-card-software"/);
    assert.match(content, /class="work-card-highlights"/);
    assert.match(content, /<details class="work-card-highlights">\s*<summary>[\s\S]*?More details[\s\S]*?Show less[\s\S]*?<\/summary>[\s\S]*?<h4[^>]*>Highlights<\/h4>[\s\S]*?<li>/);
    assert.match(content, /<aside\b/);
    assert.equal((content.match(/class="work-card-photo"/g) || []).length, 2);
  }
});
