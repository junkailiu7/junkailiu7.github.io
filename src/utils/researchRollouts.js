// The small diagrams illustrate research decisions. Values describe the drawings, not model scores.
export const FINISH_MS = 6200 / 0.75;

const tracks = [
  {
    name: '3D refinement', project: 'streamrefine', color: '#08765b', beam: '#08aa79',
    question: 'When should refinement stop?',
    unit: 'Pass', metric: 'Next action', count: 4,
    level: t => .1 ** t,
    lines: [
      ['when to stop', 'By trying extra steps during training, the model learns when to stop refining a 3D image.'],
      ['whether another pass will help', 'At each step, the model predicts whether another pass will help.'],
      ['how many steps', 'The model learns how many steps each 3D image needs.'],
    ],
  },
  {
    name: 'Video generation', project: 'cardiofad', color: '#076e80', beam: '#119caf',
    question: 'Which frames capture cardiac motion?',
    unit: 'Frame', metric: 'Keyframes', count: 24,
    level: (t, sample) => .5 + .42 * Math.sin(2 * Math.PI * (t * 1.5 + sample / 3)),
    lines: [
      ['which frames to generate first', 'My model uses cardiac motion to learn which frames to generate first.'],
      ['which moments matter', 'I train a model to identify which moments matter most for capturing motion.'],
      ['where to place keyframes', 'A time series helps the model learn where to place keyframes.'],
    ],
  },
  {
    name: '3D sampling', project: 'volumeprobe', color: '#265fb5', beam: '#3181e1',
    question: 'Which 3D regions should we sample?',
    unit: 'Crop', metric: 'Selected', count: 12,
    level: (t, sample) => .55 + .4 * Math.sin(2 * Math.PI * (t * 3.6 - sample / 4)),
    lines: [
      ['where to sample', 'Before pretraining, I use anatomy and image detail to decide where to sample 3D crops.'],
      ['which regions add new information', 'I compare candidate crops to see which regions add new information.'],
      ['a diverse set of crops', 'My sampler selects a diverse set of crops from each volume without additional training.'],
    ],
  },
  {
    name: 'Image generation', project: 'copedit', color: '#4c54b8', beam: '#6367db',
    question: 'Which slices or modalities are missing?',
    unit: 'Step', metric: 'Missing', count: 20,
    level: (t, sample) => (.6 + .15 * sample) * (1 - t) ** 1.5,
    lines: [
      ['what’s missing', 'My diffusion model infers what’s missing from a partial MRI scan to guide synthesis.'],
      ['where the gaps are', 'I train the model to infer where the gaps are from the image itself.'],
      ['how much is missing', 'The model estimates how much is missing to guide image synthesis.'],
    ],
  },
  {
    name: 'Autoregressive models', project: 'spira', color: '#7543b8', beam: '#9550d5',
    question: 'How much prior context should we keep?',
    unit: 'Patch', metric: 'Context weight', count: 20,
    level: (t, sample) => t === 0 ? 0 : .5 + .32 * Math.sin(t * 10 + sample) + .14 * Math.sin(t * 23),
    lines: [
      ['how to balance', 'For each patch, the model learns how to balance the input and its own predictions.'],
      ['when to rely on the source', 'My model learns when to rely on the source and when to use earlier patches.'],
      ['how much context to keep', 'I train a gate to decide how much context to keep for each new patch.'],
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
    // In the sketch, select the highest bar on each of the three slices.
    const picks = track.project === 'volumeprobe' ? [0, 4, 8].map(start => {
      const slice = values.slice(start, start + 4);
      return start + slice.indexOf(Math.max(...slice));
    }) : [];
    return { ...track, keyword, text, values, variant, keyframes, picks };
  });
}

export function readStep({ project, values, keyframes, picks }, step) {
  if (project === 'cardiofad') return String(keyframes.filter(i => i <= step).length);
  if (project === 'volumeprobe') return String(picks.filter(i => i <= step).length);
  if (project === 'streamrefine') return step === values.length - 1 ? 'Stop' : 'Refine';
  return Math.round(values[step] * 100) + '%';
}
