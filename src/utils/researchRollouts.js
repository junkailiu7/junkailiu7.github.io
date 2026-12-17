// Each alternative describes a real project. Only the decoding traces are simulated.
const tracks = [
  {
    name: 'Video generation', color: '#61e6c9',
    lines: [
      ['cardiofad', 'heart', 'For my PhD, I built a model that generates a video of a beating heart from a single image.'],
      ['cardiofad', 'keyframes', 'I use keyframes to capture the moments when the heart changes shape most.'],
      ['cardiofad', 'motion', 'I study how a cardiac signal can guide the motion between video frames.'],
    ],
  },
  {
    name: 'Diffusion models', color: '#83beff',
    lines: [
      ['copedit', 'diffusion', 'I trained a diffusion transformer to fill in missing MRI slices and even entire modalities.'],
      ['copedit', 'scan', 'I tell the model how much of a scan is missing before it starts denoising.'],
      ['copedit', 'slices', 'I use one model to reconstruct missing slices and synthesize a missing MRI contrast.'],
    ],
  },
  {
    name: 'Autoregressive models', color: '#c3adff',
    lines: [
      ['streamrefine', 'refining', 'I teach a model when to stop refining a 3D image by letting it try a few extra steps.'],
      ['spira', 'source', 'I study when to trust the source scan and when to rely on previously generated tokens.'],
      ['streamrefine', 'streaming', 'I adapted ideas from streaming video generation to refine a single 3D scan step by step.'],
    ],
  },
  {
    name: '3D representations', color: '#ffc480',
    lines: [
      ['volumeprobe', 'regions', 'I study which regions of a 3D scan teach a model the most about anatomy.'],
      ['meduet', 'anatomy', 'I separate anatomy from image appearance so one model can generate and analyze 3D scans.'],
      ['volumeprobe', 'crops', 'I changed how we sample 3D crops while keeping the same model and training budget.'],
    ],
  },
];

export const DECODE_MS = 5500;
export const FINISH_MS = DECODE_MS + 1200;

// A seeded generator keeps Replay identical, including draft corrections.
function sampler(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function sampleRollouts(sample) {
  const random = sampler(7321 + sample * 30203);
  return tracks.map(({ name, color, lines }, index) => {
    const [project, keyword, text] = lines[sample % lines.length];
    const words = text.split(' ');
    const tokens = words.map((word, i) => {
      const probability = .16 + .82 * random();
      const match = random() < probability;
      const noise = Math.floor(random() * 100);
      // Unresolved characters stand in for rejected draft tokens, never false biographical claims.
      const slot = noise % word.length;
      const draft = match ? word : word.slice(0, slot) + '×' + word.slice(slot + 1);
      return {
        word, label: word.replace(/[.,]$/, ''), draft, probability, logp: Math.log(probability),
        accepted: draft === word, noise,
        time: 250 + index * 65 + (i + .4 * random()) * (DECODE_MS - 550 - index * 115) / (words.length - 1),
      };
    });
    const kept = tokens.filter(token => token.accepted).length;
    return {
      name, project, text, color, tokens, kept, reward: kept / tokens.length,
      verifyAt: DECODE_MS + 300 + 260 * index,
      focus: tokens.findIndex(token => token.word === keyword),
    };
  });
}

const symbols = '⠿⊹×#%○01+⠷⋮≋∷⋯';

// Scrambled word masks resolve in parallel before the left-to-right verification pass.
export function draftMask(token, elapsed) {
  const remaining = token.time - elapsed;
  const visible = Math.max(0, 1 - remaining / (token.accepted ? 930 : 400));
  const tick = Math.floor((elapsed + token.noise) / 155);
  return Array.from(token.draft, (char, i) => {
    const key = i * 17 + token.noise;
    if (visible > (key % 13 + 1) / 14) return char;
    return symbols[(key + tick * 3) % symbols.length];
  }).join('');
}
