const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const carousel = html.slice(
  html.indexOf('    const experienceTabs ='),
  html.indexOf('    const menuToggle ='),
);

function createCarousel({ compact = false, reducedMotion = false } = {}) {
  const timers = new Map();
  let timerId = 0;
  let observer;
  const document = { activeElement: null, hidden: false, addEventListener() {} };
  function element(id) {
    const handlers = new Map();
    const attributes = new Map();
    return {
      id, style: {}, classList: { contains: () => true },
      addEventListener(type, callback) {
        if (!handlers.has(type)) handlers.set(type, []);
        handlers.get(type).push(callback);
      },
      emit(type, event = {}) {
        for (const callback of handlers.get(type) || []) callback(event);
      },
      setAttribute(name, value) { attributes.set(name, value); },
      getAttribute(name) { return attributes.get(name); },
      getAnimations() { return []; },
      animate() {},
      focus() {
        document.activeElement = this;
        section.emit('focusin');
      },
    };
  }
  const tabs = ['fabricator', 'career-center', 'sql-ta', 'data-science']
    .map(id => element(`experience-tab-${id}`));
  const panels = tabs.map(tab => element(tab.id.replace('-tab-', '-panel-')));
  const section = element('experience');
  const playback = element('experience-playback');
  const previous = element('experience-previous');
  const next = element('experience-next');
  const lightbox = element('lightbox');
  const elements = [...tabs, ...panels, section, playback, previous, next, lightbox];
  section.contains = target => target !== lightbox && elements.includes(target);
  document.getElementById = id => elements.find(element => element.id === id);
  document.querySelectorAll = selector => selector.includes('tabpanel') ? panels : tabs;
  const window = {
    setTimeout(callback, delay) {
      timers.set(++timerId, { callback, delay });
      return timerId;
    },
    clearTimeout(id) { timers.delete(id); },
    matchMedia(query) {
      return {
        matches: query.includes('max-width') ? compact : reducedMotion,
        addEventListener() {},
      };
    },
  };
  class IntersectionObserver {
    constructor(callback) { observer = callback; }
    observe() {}
  }
  vm.runInNewContext(carousel, {
    window, document, IntersectionObserver,
    getComputedStyle: panel => ({ transform: panel.style.transform || 'none' }),
  });
  observer([{ isIntersecting: true }]);
  return {
    tabs, section, playback, previous, next, timers, document, lightbox,
    visible(value) { observer([{ isIntersecting: value }]); },
    selected() { return tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true'); },
    tick() {
      assert.equal(timers.size, 1);
      const [id, timer] = timers.entries().next().value;
      timers.delete(id);
      timer.callback();
    },
  };
}

test('Start resumes after timeline and arrow interaction despite hover and retained focus', () => {
  const carousel = createCarousel();
  carousel.section.emit('pointerenter', { pointerType: 'mouse' });
  carousel.playback.focus();
  carousel.playback.emit('click');
  carousel.tabs[3].focus();
  carousel.tabs[3].emit('click');
  carousel.previous.focus();
  carousel.previous.emit('click');
  assert.equal(carousel.timers.size, 0);
  carousel.playback.focus();
  carousel.playback.emit('click');
  assert.equal(carousel.playback.getAttribute('aria-pressed'), 'false');
  const selected = carousel.selected();
  carousel.tick();
  assert.equal(carousel.selected(), (selected + 1) % 4);
  assert.equal(carousel.timers.size, 1);
});

test('Pause cancels autoplay and manual navigation does not restart it', () => {
  const carousel = createCarousel();
  carousel.playback.emit('click');
  carousel.next.emit('click');
  carousel.tabs[3].emit('click');
  carousel.section.emit('pointerleave');
  assert.equal(carousel.timers.size, 0);
  assert.equal(carousel.playback.getAttribute('aria-pressed'), 'true');
});

test('Explicit Start still pauses for subsequent manual interaction and offscreen content', () => {
  const carousel = createCarousel({ reducedMotion: true });
  carousel.playback.focus();
  carousel.playback.emit('click');
  assert.equal(carousel.timers.size, 1);
  carousel.visible(false);
  assert.equal(carousel.timers.size, 0);
  carousel.visible(true);
  assert.equal(carousel.timers.size, 1);
  carousel.next.focus();
  carousel.next.emit('click');
  assert.equal(carousel.timers.size, 0);
  carousel.section.emit('pointerleave');
  assert.equal(carousel.timers.size, 0);
});

test('Mobile stays manual even if the hidden playback button is activated', () => {
  const carousel = createCarousel({ compact: true });
  assert.equal(carousel.selected(), 3);
  carousel.playback.emit('click');
  carousel.playback.emit('click');
  assert.equal(carousel.playback.hidden, true);
  assert.equal(carousel.timers.size, 0);
});

test('Explicit Start does not override hidden-page or lightbox suspension', () => {
  const carousel = createCarousel({ reducedMotion: true });
  carousel.playback.focus();
  carousel.playback.emit('click');
  carousel.document.hidden = true;
  carousel.visible(true);
  assert.equal(carousel.timers.size, 0);
  carousel.document.hidden = false;
  carousel.lightbox.classList.contains = () => false;
  carousel.visible(true);
  assert.equal(carousel.timers.size, 0);
  carousel.lightbox.classList.contains = () => true;
  carousel.visible(true);
  assert.equal(carousel.timers.size, 1);
});
