import assert from 'node:assert/strict';
import test from 'node:test';
import {createProgressStore} from '../src/progress.js';

const oldSave = {unlocked: 1, best: {0: {medal: 3, time: 14.182765000000085}}, muted: true};

function fixture(initial = oldSave) {
  let raw = JSON.stringify(initial);
  const writes = [], notices = [];
  const saves = {
    async read(key) {
      assert.equal(key, 'progress-v1');
      return raw;
    },
    async write(key, data) {
      assert.equal(key, 'progress-v1');
      writes.push(JSON.parse(data));
      raw = data;
    },
  };
  const store = createProgressStore(saves, 9, message => notices.push(message));
  return {store, saves, writes, notices, replace: value => { raw = value; }};
}

test('an unchanged 1.0.0 save survives startup and pause byte for byte', async () => {
  const {store, writes} = fixture();
  await store.load();
  assert.deepEqual(store.progress, oldSave);
  await store.save();
  assert.equal(writes.length, 0);
});

test('checkpoint writes retain old records and fresher records from another tab', async () => {
  const {store, writes, replace} = fixture();
  await store.load();
  replace(JSON.stringify({
    unlocked: 4, best: {0: {medal: 2, time: 12}, 3: {medal: 2, time: 60}}, muted: false,
  }));
  store.progress.unlocked = 2;
  store.progress.best[1] = {medal: 2, time: 25};
  await store.save();
  assert.deepEqual(writes[0], {
    unlocked: 4, best: {0: {medal: 3, time: 12}, 1: {medal: 2, time: 25}, 3: {medal: 2, time: 60}}, muted: false,
  });
});

test('a missing save starts fresh and rapid settings changes settle in order', async () => {
  const {store, writes, replace} = fixture();
  replace(null);
  await store.load();
  assert.deepEqual(store.progress, {unlocked: 0, best: {}, muted: false});
  store.progress.muted = true;
  const first = store.save();
  store.progress.muted = false;
  await Promise.all([first, store.save()]);
  assert.deepEqual(writes.map(save => save.muted), [true, false]);
});

test('a failed read or unrecognized document keeps the existing slot untouched', async () => {
  for (const result of [new Error('unavailable'), '', 'null', '{}', '{"unlocked":2,"best":{"0":{}},"muted":false}']) {
    const {store, saves, writes, notices} = fixture();
    saves.read = async () => {
      if (result instanceof Error) throw result;
      return result;
    };
    await store.load();
    store.progress.muted = true;
    await store.save();
    assert.equal(writes.length, 0);
    assert.equal(notices.length, 1);
  }
});

test('a failed write can be retried at the next pause', async () => {
  const {store, saves, writes, notices} = fixture();
  await store.load();
  const write = saves.write;
  saves.write = async () => { throw new Error('busy'); };
  store.progress.muted = false;
  await store.save();
  assert.equal(notices.length, 1);
  saves.write = write;
  await store.save();
  assert.deepEqual(writes, [{...oldSave, muted: false}]);
});
