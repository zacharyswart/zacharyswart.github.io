const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const section = html.slice(html.indexOf('<section id="projects"'), html.indexOf('<!-- LIFE & ADVENTURES -->'));
const cards = [...section.matchAll(/<article class="media-card">([\s\S]*?)<\/article>/g)].map(match => match[1]);

test('project cards retain all original full-size images without disclosures', () => {
  assert.equal(cards.length, 4);
  const expected = [
    ['excel/project-1', 3],
    ['excel/project-2', 5],
    ['powerbi/project-1', 3],
    ['powerbi/project-2', 3],
  ];
  cards.forEach((card, index) => {
    const [project, imageCount] = expected[index];
    assert.match(card, /<h3>[\s\S]*?<\/h3>[\s\S]*?<button[^>]+class="media-cover"/);
    assert.doesNotMatch(card, /<details|<summary|project-title-toggle|project-details/);
    const logo = project.startsWith('excel/') ? 'alt="Excel"' : 'alt="Power BI"';
    assert.ok(card.includes(logo));
    assert.ok(card.includes(`/images/previews/projects/${project}/1.webp?v=2`));
    assert.ok(card.includes(`/images/projects/${project}/1.jpg`));
    assert.match(card, /<button[^>]+class="media-cover"[^>]+data-fullsrc="[^"]+"/);
    assert.doesNotMatch(card, /Enlarge cover image/);
    assert.match(card, /class="media-gallery /);
    for (let image = 1; image <= imageCount; image++) {
      assert.ok(card.includes(`data-fullsrc="/images/projects/${project}/${image}.jpg"`));
    }
    assert.equal((card.match(/data-fullsrc=/g) || []).length, imageCount);
  });
});

test('adventure cards retain location links and every existing photo', () => {
  const adventures = html.slice(html.indexOf('<section id="adventures"'), html.indexOf('<!-- CONTACT -->'));
  const albums = [
    ['mission', ['main', '1', '2', '3', '4', '5', '6', '7', '9']],
    ['zion', ['main', '1', '2', '3', '4', '5', '6', '7', '8']],
    ['slc', ['main', '1', '2', '3', '4']],
  ];
  for (const [location, photos] of albums) {
    const card = adventures.match(new RegExp(`<article class="media-card" id="${location}">([\\s\\S]*?)</article>`));
    assert.ok(card);
    for (const photo of photos) {
      assert.ok(card[1].includes(`data-fullsrc="/images/${location}/${photo}.jpg"`));
    }
    assert.equal((card[1].match(/data-fullsrc=/g) || []).length, photos.length);
    assert.match(card[1], /class="media-previous"/);
    assert.match(card[1], /class="media-next"/);
  }
});

test('media card controls navigate images', () => {
  const code = html.slice(html.indexOf("    document.querySelectorAll('.media-card').forEach"),
    html.indexOf('    const softwareViewport ='));
  const control = () => ({
    addEventListener(type, handler) { this[type] = handler; },
  });
  const image = (src, fullsrc, alt, position = '') => ({
    src, dataset: { fullSrc: fullsrc }, alt, style: { objectPosition: position },
    getAttribute(name) { return this[name]; },
  });
  const coverImage = image('1.webp', '1.jpg', 'First screenshot');
  const cover = {
    ...control(),
    dataset: {},
    attributes: {},
    querySelector: () => coverImage,
    setAttribute(name, value) { this.attributes[name] = value; },
  };
  const gallery = { querySelectorAll: () => [image('2.webp', '2.jpg', 'Second screenshot', '50% 15%')] };
  const previous = control();
  const next = control();
  const navigation = { querySelector: selector => selector === '.media-previous' ? previous : next };
  const position = {};
  const elements = {
    '.media-cover': cover,
    '.media-gallery': gallery, '.media-navigation': navigation, '.media-position': position,
  };
  const card = { querySelector: selector => elements[selector] };
  const document = { querySelectorAll: () => [card] };
  vm.runInNewContext(code, { document });

  assert.equal(gallery.hidden, true);
  assert.equal(navigation.hidden, false);
  assert.equal(position.textContent, '1 / 2');
  next.click();
  assert.equal(coverImage.src, '2.webp');
  assert.equal(coverImage.alt, 'Second screenshot');
  assert.equal(coverImage.style.objectPosition, '50% 15%');
  assert.equal(cover.dataset.fullsrc, '2.jpg');
  assert.equal(cover.attributes['aria-label'], 'Enlarge Second screenshot');
  assert.equal(position.textContent, '2 / 2');
  next.click();
  assert.equal(coverImage.src, '1.webp');
  assert.equal(coverImage.style.objectPosition, '');
  previous.click();
  assert.equal(coverImage.src, '2.webp');

  const touch = (x, y, identifier = 1) => ({ clientX: x, clientY: y, identifier });
  const start = (...touches) => cover.touchstart({ touches });
  const end = (changedTouches, touches = []) => {
    const event = { changedTouches, touches, cancelable: true, preventDefault() { this.prevented = true; } };
    cover.touchend(event);
    return event;
  };
  start(touch(200, 80));
  assert.equal(end([touch(120, 85)]).prevented, true);
  assert.equal(coverImage.src, '1.webp');
  start(touch(120, 80));
  assert.equal(end([touch(200, 85)]).prevented, true);
  assert.equal(coverImage.src, '2.webp');
  start(touch(120, 80));
  assert.equal(end([touch(130, 85)]).prevented, undefined);
  start(touch(120, 80));
  assert.equal(end([touch(170, 170)]).prevented, undefined);
  start(touch(120, 80));
  cover.touchmove({ touches: [touch(140, 80), touch(200, 80, 2)] });
  assert.equal(end([touch(220, 80)]).prevented, undefined);
  start(touch(120, 80));
  cover.touchcancel();
  assert.equal(end([touch(220, 80)]).prevented, undefined);
  assert.equal(coverImage.src, '2.webp');
});
