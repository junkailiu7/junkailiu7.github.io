import { useState } from 'react';
import { ArrowUpRight, BookOpenText, Network } from 'lucide-react';
import { ImageStack, VideoFrames, FeatureCube } from './ResearchIllustrations';
import { publications } from '../siteConfig';
import { researchStages } from '../data/researchInterests';
import '../css/ResearchInterests.css';

const illustrations = { image: ImageStack, video: VideoFrames, representation: FeatureCube };
const papersById = Object.fromEntries(publications.filter(paper => paper.group !== 'Bioinformatics').map(paper => [paper.id, paper]));
const projectCount = new Set(researchStages.flatMap(stage =>
  stage.topics.flatMap(topic => topic.papers)
).filter(id => papersById[id])).size;

export default function ResearchInterests() {
  const [hoveredPaper, setHoveredPaper] = useState(null);
  const [focusedPaper, setFocusedPaper] = useState(null);
  const activePaper = focusedPaper || hoveredPaper;
  const active = papersById[activePaper];

  return <section id="research-interests" className="research-interests" aria-labelledby="research-heading">
    <h2 className="card-title research-heading" id="research-heading"><span aria-hidden="true">🔬</span>Research Interests</h2>
    <div className="research-stages">
      {researchStages.map(stage => {
        const Illustration = illustrations[stage.id];
        const related = activePaper && stage.topics.some(topic => topic.papers.includes(activePaper));
        return <article key={stage.id} className={`research-stage research-${stage.id}${related ? ' is-related' : ''}`} aria-labelledby={`research-stage-${stage.id}`}>
          <div className="research-stage-label">
            <span className="research-stage-icon"><Illustration /></span>
            <div><h3 id={`research-stage-${stage.id}`}>{stage.title}</h3><p>{stage.description}</p></div>
          </div>
          <div className="research-topic-rows">
            {stage.topics.map(topic => <div className={`research-topic-row${activePaper && topic.papers.includes(activePaper) ? ' is-related' : ''}`} key={topic.title}>
              <h4>{topic.title}</h4>
              <div className="research-paper-list">
                {topic.papers.map(id => {
                  const paper = papersById[id];
                  if (!paper) return null;
                  return <a key={id} className={`research-paper${activePaper === id ? ' is-active' : ''}`}
                    href={paper.projectUrl || paper.link} target="_blank" rel="noreferrer"
                    aria-label={`${paper.name}: ${paper.title}`} title={paper.tldr || paper.title}
                    onMouseEnter={() => setHoveredPaper(id)} onMouseLeave={() => setHoveredPaper(null)}
                    onFocus={() => setFocusedPaper(id)} onBlur={() => setFocusedPaper(null)}>
                    {paper.name}<ArrowUpRight size={14} aria-hidden="true" />
                  </a>;
                })}
              </div>
            </div>)}
          </div>
        </article>;
      })}
      <div className={`research-insight${active ? ' has-paper' : ''}`} aria-live="polite" aria-atomic="true">
        {active ? <BookOpenText size={17} aria-hidden="true" /> : <Network size={17} aria-hidden="true" />}
        <p className="research-intro" aria-hidden={Boolean(active)}>
          <strong>{projectCount} connected projects</strong>
          <span>Generative modeling and 3D representation learning. Select a paper to explore its project or publication.</span>
        </p>
        {active && <p><strong>{active.name}</strong><span>{active.tldr || active.title}</span></p>}
      </div>
    </div>
  </section>;
}
