import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { closestKeyframe, duration, examples, frameAt, sequenceFiles, stepAt, stepTimes } from '../src/utils/researchSequences.js';

test('every research example has a complete sequence and a project link', () => {
  const papers = JSON.parse(readFileSync(new URL('../config/publications.json', import.meta.url), 'utf8'));
  for (const id of ['streamrefine', 'cardiofad']) {
    assert.match(papers.find(p => p.id === id).projectUrl, /^https:\/\//);
  }
  const files = examples.flatMap(example => {
    const { steps, keyframes, video } = sequenceFiles(example);
    assert.equal(steps.length, stepTimes.length - 1);
    assert.equal(keyframes.length, 5);
    return [...steps, ...keyframes, video];
  });
  assert.deepEqual(files.sort(), readdirSync(new URL('../src/assets/motion/', import.meta.url)).sort());
});

test('refinement starts at noise and ends after all four steps', () => {
  assert.equal(stepAt(0), 0);
  stepTimes.forEach((ms, index) => {
    assert.equal(stepAt(ms), index);
    if (index) assert.equal(stepAt(ms - 1), index - 1);
  });
  assert.equal(stepAt(duration), 4);
  assert.ok(stepTimes.at(-1) < duration);
});

test('keyframes and frame seeking map to both cardiac video rates', () => {
  for (const example of examples) {
    const { frames, fps, keyframes } = example;
    assert.equal(frames / fps, duration / 3000);
    assert.equal(frameAt(frames / fps, example), frames - 1);
    assert.equal(frameAt(-1, example), 0);
    assert.deepEqual(keyframes, [...new Set(keyframes)].sort((a, b) => a - b));
    for (let i = 0; i < frames; i++) {
      assert.equal(frameAt((i + .5) / fps, example), i);
      const nearest = closestKeyframe(i, keyframes);
      assert.equal(Math.abs(nearest - i), Math.min(...keyframes.map(k => Math.abs(k - i))));
    }
    for (const i of keyframes) assert.ok(i >= 0 && i < frames);
  }
});
