// A paper can connect more than one capability.
export const researchStages = [
  { id: 'image', title: 'Image Generation', description: 'Synthesizing, completing, and translating 3D images.', topics: [
    { title: 'Conditional Image Completion', papers: ['copedit', 'sagcnet'] },
    { title: 'Autoregressive Translation', papers: ['streamrefine', 'spira'] },
    { title: 'Controllable Latent Synthesis', papers: ['meduet'] },
  ] },
  { id: 'video', title: 'Video Generation', description: 'Generating motion and adapting video models for 3D images.', topics: [
    { title: 'Sparse-observation Video Synthesis', papers: ['cardiofad'] },
    { title: 'Autoregressive Refinement', papers: ['streamrefine'] },
  ] },
  { id: 'representation', title: 'Representation Learning', description: 'Learning transferable structure from 3D images.', topics: [
    { title: 'Informative 3D Sampling', papers: ['volumeprobe'] },
    { title: 'Disentangled Latent Pretraining', papers: ['meduet'] },
  ] },
];
