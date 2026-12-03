import { useState } from 'react';
import { Eye, Image, Sparkles, Video } from 'lucide-react';
import { publications } from '../siteConfig';
import { researchStages } from '../data/researchInterests';
import '../css/ResearchInterests.css';

const icons = { eye: Eye, image: Image, video: Video };
const papersById = Object.fromEntries(publications.filter(paper => paper.group !== 'Bioinformatics').map(paper => [paper.id, paper]));

export default function ResearchInterests() {
  const [hoveredPaper, setHoveredPaper] = useState(null);
  const [focusedPaper, setFocusedPaper] = useState(null);
  const activePaper = focusedPaper || hoveredPaper;
  const active = papersById[activePaper];

  return <section id="research-interests" className="research-interests" aria-labelledby="research-heading">
    <h2 className="card-title research-heading" id="research-heading"><span aria-hidden="true">🔬</span>Research Interests</h2>
    <div className="research-stages">
      {researchStages.map(stage => {
        const Icon = icons[stage.icon];
        const related = activePaper && stage.topics.some(topic => topic.papers.includes(activePaper));
        return <article key={stage.id} className={`research-stage research-tone-${stage.tone}${related ? ' is-related' : ''}`} aria-labelledby={`research-stage-${stage.id}`}>
          <div className="research-stage-label">
            <span className="research-stage-icon"><Icon aria-hidden="true" /></span>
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
                    onFocus={() => setFocusedPaper(id)} onBlur={() => setFocusedPaper(null)}>{paper.name}</a>;
                })}
              </div>
            </div>)}
          </div>
        </article>;
      })}
    </div>
    <div className={`research-insight${active ? ' has-paper' : ''}`} aria-live="polite" aria-atomic="true">
      <Sparkles size={17} aria-hidden="true" />
      <p>{active ? <><strong>{active.name}</strong><span>{active.tldr || active.title}</span></> : <><strong>Six connected projects</strong><span>Generative modeling and 3D representation learning. Select a paper to explore its project or publication.</span></>}</p>
    </div>
  </section>;
}
