// The small diagrams illustrate generation. Their values describe the drawings, not model scores.
export const FINISH_MS = 6200;

const tracks = [
  {
    name: 'Video generation', project: 'cardiofad', color: '#057464',
    unit: 'Frame', metric: 'Height', count: 24,
    level: (t, sample) => .5 + .42 * Math.sin(2 * Math.PI * (t * 1.5 + sample / 3)),
    lines: [
      ['keyframes', 'I use keyframes to turn a single image into a video with smooth motion.'],
      ['motion', 'I study how a time series can guide motion between video frames.'],
      ['diffusion', 'I use diffusion to generate a sequence from a single observation.'],
    ],
  },
  {
    name: 'Image generation', project: 'copedit', color: '#096d93',
    unit: 'Step', metric: 'Noise', count: 20,
    level: (t, sample) => (1 - t) ** (1.5 + sample * .5),
    lines: [
      ['diffusion', 'I use a diffusion transformer to reconstruct missing parts of an image.'],
      ['missing', 'I tell the model how much of the input is missing before it starts denoising.'],
      ['3D images', 'I train one model to complete 3D images and translate them between modalities.'],
    ],
  },
  {
    name: 'Autoregressive models', project: 'spira', color: '#345bbd',
    unit: 'Patch', metric: 'Coverage', count: 20,
    level: t => (1 + 19 * t) / 20,
    lines: [
      ['next patch', 'I study how the input and earlier predictions guide the next patch of an image.'],
      ['context', 'I teach the model to choose which parts of its context to keep as it generates an image.'],
      ['source', 'I study when to trust the source image and when to rely on what the model has drawn.'],
    ],
  },
  {
    name: '3D refinement', project: 'streamrefine', color: '#7543b8',
    unit: 'Pass', metric: 'Update size', count: 4,
    level: (t, sample) => (.45 + .08 * sample) ** (3 * t),
    lines: [
      ['when to stop', 'I teach a model when to stop refining a 3D image.'],
      ['extra steps', 'I let the model try extra steps during training to see when they improve the result.'],
      ['streaming video', 'I adapt ideas from streaming video generation to refine a single 3D image in stages.'],
    ],
  },
];

export function sampleRollouts(sample) {
  return tracks.map(({ lines, count, level, ...track }) => {
    const variant = sample % lines.length;
    const [keyword, text] = lines[variant];
    const values = Array.from({ length: count }, (_, i) => level(i / (count - 1), variant));
    return { ...track, keyword, text, values, variant };
  });
}
