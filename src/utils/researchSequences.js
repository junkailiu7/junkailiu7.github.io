// StreamRefine's illustrative training sequence and CardioFAD's generated clips.
// Frame indices in the source projects start at zero. Only the UI numbers them from one.
const cmr = { fps: 20, frames: 50, keyframes: [2, 17, 22, 31, 43] };
export const examples = [
  { plane: 'Axial', clip: 'cmr-06', label: 'Cardiac MRI · Slice 7', ...cmr },
  { plane: 'Sagittal', clip: 'echo', label: 'Echocardiography', fps: 50, frames: 125, keyframes: [1, 27, 44, 85, 110] },
  { plane: 'Coronal', clip: 'cmr-04', label: 'Cardiac MRI · Slice 5', ...cmr },
];

export function sequenceFiles({ plane, clip, keyframes }) {
  return {
    steps: [1, 2, 3, 4].map(i => `${plane.toLowerCase()}-${i}.png`),
    keyframes: keyframes.map(i => `${clip}-${i}.png`),
    video: `${clip}.mp4`,
  };
}

// Hold the last refinement for inspection while the 2.5 s cardiac clip plays three times.
export const duration = 7500;
export const stepTimes = [0, 650, 2250, 3850, 5450];

export function stepAt(ms) {
  return stepTimes.findLastIndex(start => start <= ms);
}

export function frameAt(seconds, { fps, frames }) {
  return Math.min(frames - 1, Math.max(0, Math.floor(seconds * fps)));
}

export function closestKeyframe(frame, indices) {
  return indices.reduce((best, i) => Math.abs(i - frame) < Math.abs(best - frame) ? i : best);
}
