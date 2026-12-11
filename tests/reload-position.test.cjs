const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function setup(type, hash = '#experience') {
  const callbacks = {};
  const calls = [];
  const state = { key: 'value' };
  const history = {
    state,
    scrollRestoration: 'auto',
    replaceState: (...args) => calls.push(['replaceState', ...args]),
  };
  const window = {
    addEventListener: (name, callback) => { callbacks[name] = callback; },
    requestAnimationFrame: callback => callback(),
    scrollTo: options => calls.push(['scrollTo', options.top, options.left, options.behavior]),
  };
  vm.runInNewContext(code, {
    performance: { getEntriesByType: () => [{ type }] },
    history,
    location: { pathname: '/', search: '?preview=1', hash },
    window,
  });
  return { callbacks, calls, history, state };
}

test('reload clears the section anchor and returns to the top', () => {
  const { callbacks, calls, history, state } = setup('reload');
  assert.equal(history.scrollRestoration, 'manual');
  assert.deepEqual(calls, [['replaceState', state, '', '/?preview=1']]);
  callbacks.pageshow();
  assert.deepEqual(calls[1], ['scrollTo', 0, 0, 'instant']);
  assert.equal(history.scrollRestoration, 'auto');
});

test('normal navigation and history traversal preserve section and scroll behavior', () => {
  for (const type of ['navigate', 'back_forward']) {
    const { callbacks, calls, history } = setup(type);
    assert.deepEqual(calls, []);
    assert.equal(callbacks.pageshow, undefined);
    assert.equal(history.scrollRestoration, 'auto');
  }
});

test('reload without an anchor leaves the address unchanged', () => {
  const { callbacks, calls } = setup('reload', '');
  assert.deepEqual(calls, []);
  callbacks.pageshow();
  assert.deepEqual(calls, [['scrollTo', 0, 0, 'instant']]);
});
