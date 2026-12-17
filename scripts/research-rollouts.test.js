import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DECODE_MS, FINISH_MS, draftMask, sampleRollouts } from '../src/utils/researchRollouts.js';

const publications = JSON.parse(readFileSync(new URL('../config/publications.json', import.meta.url), 'utf8'));

test('each research story is connected to a published project page and a focus word', () => {
  for (const sample of [0, 1, 2]) {
    const tracks = sampleRollouts(sample);
    assert.equal(new Set(tracks.map(t => t.name)).size, 4);
    for (const track of tracks) {
      const project = publications.find(p => p.id === track.project);
      assert.match(project.projectUrl, /^https:\/\//);
      assert.ok(track.tokens[track.focus]);
      assert.equal(track.tokens.map(t => t.word).join(' '), track.text);
    }
  }
});

test('replaying preserves the trace, while resampling changes the stories and scores', () => {
  const first = sampleRollouts(0);
  assert.deepEqual(sampleRollouts(0), first);
  const next = sampleRollouts(1);
  for (const key of ['text', 'project', 'reward']) {
    assert.notDeepEqual(first.map(track => track[key]), next.map(track => track[key]));
  }
});

test('the draft resolves in order and rewards count exact matches after decoding', () => {
  for (let sample = 0; sample < 20; sample++) {
    for (const track of sampleRollouts(sample)) {
      let previous = 0;
      for (const token of track.tokens) {
        assert.ok(token.time > previous && token.time < DECODE_MS);
        assert.ok(token.probability > 0 && token.probability < 1);
        assert.equal(token.logp, Math.log(token.probability));
        assert.equal(draftMask(token, token.time), token.draft);
        assert.equal(token.accepted, token.word === token.draft);
        previous = token.time;
      }
      assert.ok(track.verifyAt > DECODE_MS && track.verifyAt <= FINISH_MS);
      assert.equal(track.reward, track.tokens.filter(t => t.draft === t.word).length / track.tokens.length);
    }
  }
});
