const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const code = html.slice(html.indexOf("    const softwareViewport ="),
  html.indexOf("    const menuToggle ="));

function setup(reducedMotion = false) {
  const classes = new Set();
  const events = {};
  const animation = { animationName: 'software-scroll', currentTime: 12000, effect: { getTiming: () => ({ duration: 70000 }) } };
  const copy = { classList: { add() {} }, setAttribute() {} };
  const list = {
    children: [{ hasAttribute: () => true }],
    cloneNode: () => copy,
    getBoundingClientRect: () => ({ width: 2000 }),
  };
  const track = {
    firstElementChild: list,
    style: { setProperty() {} },
    appendChild() {},
    getAnimations: () => [animation],
  };
  const viewport = {
    classList: { add: name => classes.add(name), remove: name => classes.delete(name) },
    querySelector: () => track,
    addEventListener: (name, handler) => { events[name] = handler; },
  };
  vm.runInNewContext(code, {
    document: { getElementById: () => viewport },
    window: { matchMedia: () => ({ matches: reducedMotion }) },
  });
  const touch = (x, y, identifier = 1) => ({ clientX: x, clientY: y, identifier });
  const start = (...touches) => events.touchstart({ touches });
  const move = (...touches) => {
    const event = { touches, cancelable: true, preventDefault() { this.prevented = true; } };
    events.touchmove(event);
    return event;
  };
  return { animation, classes, events, touch, start, move };
}

test('swiping pauses the strip and resumes from the dragged position', () => {
  const { animation, classes, events, touch, start, move } = setup();
  start(touch(200, 80));
  assert.equal(classes.has('is-dragging'), true);
  assert.equal(move(touch(100, 82)).prevented, true);
  assert.equal(animation.currentTime, 15500);
  events.touchend();
  assert.equal(classes.has('is-dragging'), false);
  start(touch(100, 80));
  move(touch(300, 82));
  assert.equal(animation.currentTime, 8500);
  events.touchend();
  start(touch(100, 80));
  move(touch(500, 80));
  assert.equal(animation.currentTime, 64500);
  events.touchend();
});

test('vertical scrolling, multi-touch and cancellation leave automatic movement available', () => {
  const { animation, classes, events, touch, start, move } = setup();
  start(touch(100, 80));
  assert.equal(move(touch(105, 150)).prevented, undefined);
  assert.equal(classes.has('is-dragging'), false);
  start(touch(100, 80));
  move(touch(120, 80), touch(200, 80, 2));
  assert.equal(classes.has('is-dragging'), false);
  start(touch(100, 80));
  events.touchcancel();
  assert.equal(classes.has('is-dragging'), false);
  assert.equal(animation.currentTime, 12000);
});

test('reduced motion leaves touch scrolling to the browser', () => {
  const { classes, touch, start, move, animation } = setup(true);
  start(touch(100, 80));
  assert.equal(move(touch(200, 80)).prevented, undefined);
  assert.equal(classes.has('is-dragging'), false);
  assert.equal(animation.currentTime, 12000);
});
