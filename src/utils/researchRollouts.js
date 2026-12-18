// The small diagrams illustrate generation. Their values describe the drawings, not model scores.
export const FINISH_MS = 6200 / 0.75;

const tracks = [
  {
    name: 'Video generation', project: 'cardiofad', color: '#057464',
    unit: 'Frame', metric: 'Keyframes', count: 24,
    level: (t, sample) => .5 + .42 * Math.sin(2 * Math.PI * (t * 1.5 + sample / 3)),
    lines: [
      ['which frames to generate first', 'My video model learns which frames to generate first.'],
      ['which moments matter', 'I train a model to identify which moments matter most for capturing motion.'],
      ['where to place keyframes', 'A time series helps the model learn where to place keyframes.'],
    ],
  },
  {
    name: 'Image generation', project: 'copedit', color: '#096d93',
    unit: 'Step', metric: 'Missing', count: 20,
    level: (t, sample) => (.6 + .15 * sample) * (1 - t) ** 1.5,
    lines: [
      ['what’s missing', 'My diffusion model learns what’s missing from an image and fills it in.'],
      ['where the gaps are', 'I train the model to infer where the gaps are from the image itself.'],
      ['how much is missing', 'The model estimates how much is missing to guide image synthesis.'],
    ],
  },
  {
    name: 'Autoregressive models', project: 'spira', color: '#345bbd',
    unit: 'Patch', metric: 'Context weight', count: 20,
    level: (t, sample) => t === 0 ? 0 : .5 + .32 * Math.sin(t * 10 + sample) + .14 * Math.sin(t * 23),
    lines: [
      ['how to balance', 'For each patch, the model learns how to balance the input and its own predictions.'],
      ['when to rely on the source', 'My model learns when to rely on the source and when to use earlier patches.'],
      ['how much context to keep', 'I train a gate to decide how much context to keep for each new patch.'],
    ],
  },
  {
    name: '3D refinement', project: 'streamrefine', color: '#7543b8',
    unit: 'Pass', metric: 'Next action', count: 4,
    level: t => .1 ** t,
    lines: [
      ['when to stop', 'By trying extra steps during training, the model learns when to stop refining a 3D image.'],
      ['whether another pass will help', 'At each step, the model predicts whether another pass will help.'],
      ['how many steps', 'The model learns how many steps each 3D image needs.'],
    ],
  },
];

export function sampleRollouts(sample) {
  return tracks.map(({ lines, count, level, ...track }) => {
    const variant = sample % lines.length;
    const [keyword, text] = lines[variant];
    const length = track.project === 'streamrefine' ? count - variant : count;
    const values = Array.from({ length }, (_, i) => level(i / (length - 1), variant));
    // Turning points stand in for selected keyframes in the motion sketch.
    const keyframes = track.project === 'cardiofad'
      ? values.flatMap((v, i) => i > 0 && i < length - 1 && (v - values[i - 1]) * (v - values[i + 1]) > 0 ? [i] : [])
      : [];
    return { ...track, keyword, text, values, variant, keyframes };
  });
}

export function readStep({ project, values, keyframes }, step) {
  if (project === 'cardiofad') return String(keyframes.filter(i => i <= step).length);
  if (project === 'streamrefine') return step === values.length - 1 ? 'Stop' : 'Refine';
  return Math.round(values[step] * 100) + '%';
}
