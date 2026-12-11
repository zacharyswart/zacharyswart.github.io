const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const code = html.slice(html.indexOf("    if ('IntersectionObserver' in window) {"),
  html.indexOf("    document.querySelectorAll('.media-card').forEach"));

function setup({ reducedMotion = false, focused = false, supported = true } = {}) {
  const classes = new Set();
  const target = {
    classList: { add: name => classes.add(name) },
    contains: () => focused,
  };
  let observer;
  let selector;
  const window = { matchMedia: () => ({ matches: reducedMotion }) };
  const document = { activeElement: {}, querySelectorAll: value => { selector = value; return [target]; } };
  class IntersectionObserver {
    constructor(callback) { this.callback = callback; this.unobserved = []; observer = this; }
    observe(element) { this.observed = element; }
    unobserve(element) { this.unobserved.push(element); }
  }
  if (supported) window.IntersectionObserver = IntersectionObserver;
  vm.runInNewContext(code, { window, document, IntersectionObserver });
  return { target, classes, observer, selector };
}

test('reveals only when entering the viewport and stops observing', () => {
  const { target, classes, observer, selector } = setup();
  assert.ok(selector.includes('.education-photo'));
  assert.ok(selector.includes('.work-detail'));
  assert.equal(observer.observed, target);
  observer.callback([{ target, isIntersecting: false }]);
  assert.equal(classes.size, 0);
  observer.callback([{ target, isIntersecting: true }]);
  assert.equal(classes.has('scroll-reveal'), true);
  assert.deepEqual(observer.unobserved, [target]);
});

test('skips animation for reduced motion and focused content', () => {
  for (const options of [{ reducedMotion: true }, { focused: true }]) {
    const { target, classes, observer } = setup(options);
    observer.callback([{ target, isIntersecting: true }]);
    assert.equal(classes.size, 0);
    assert.deepEqual(observer.unobserved, [target]);
  }
});

test('leaves content untouched when IntersectionObserver is unavailable', () => {
  const { classes, observer } = setup({ supported: false });
  assert.equal(observer, undefined);
  assert.equal(classes.size, 0);
});
