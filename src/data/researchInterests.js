// Research capabilities represented by the six generative and representation projects.
// A paper can connect more than one capability.
export const researchStages = [
  { id: 'image', title: 'Image Generation', description: 'Synthesizing, completing, and translating 3D images.', icon: 'image', tone: 'purple', topics: [
    { title: 'Conditional Image Completion', papers: ['copedit', 'sagcnet'] },
    { title: 'Autoregressive Translation', papers: ['spira'] },
    { title: 'Controllable Latent Synthesis', papers: ['meduet'] },
  ] },
  { id: 'video', title: 'Video Generation', description: 'Generating coherent motion from sparse observations.', icon: 'video', tone: 'green', topics: [
    { title: 'Sparse-observation Video Synthesis', papers: ['cardiofad'] },
  ] },
  { id: 'representation', title: 'Representation Learning', description: 'Learning transferable structure from 3D images.', icon: 'eye', tone: 'blue', topics: [
    { title: 'Informative 3D Sampling', papers: ['volumeprobe'] },
    { title: 'Disentangled Latent Pretraining', papers: ['meduet'] },
  ] },
];
