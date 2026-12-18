import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sampleRollouts } from '../src/utils/researchRollouts.js';

const publications = JSON.parse(readFileSync(new URL('../config/publications.json', import.meta.url), 'utf8'));

test('each research story has one highlight and a matching project link', () => {
  for (const sample of [0, 1, 2]) {
    const tracks = sampleRollouts(sample);
    assert.equal(new Set(tracks.map(track => track.name)).size, 4);
    for (const track of tracks) {
      const project = publications.find(p => p.id === track.project);
      assert.match(project.projectUrl, /^https:\/\//);
      assert.equal(track.text.split(track.keyword).length, 2);
    }
  }
});

test('replaying preserves an example and resampling changes its story', () => {
  const first = sampleRollouts(0);
  assert.deepEqual(sampleRollouts(0), first);
  const next = sampleRollouts(1);
  first.forEach((track, i) => assert.notEqual(next[i].text, track.text));
});

test('illustrations have bounded values and end with a denoised shape and a full patch grid', () => {
  for (let i = 0; i < 3; i++) {
    const tracks = sampleRollouts(i);
    assert.deepEqual(tracks.map(t => t.values.length), [24, 20, 20, 4]);
    for (const { values } of tracks) assert.ok(values.every(v => v >= 0 && v <= 1));
    const [, noise, grid, updates] = tracks;
    assert.equal(noise.values.at(-1), 0);
    assert.equal(grid.values.at(-1), 1);
    for (const { values } of [noise, updates]) {
      assert.ok(values.slice(1).every((v, j) => v < values[j]));
    }
  }
});
