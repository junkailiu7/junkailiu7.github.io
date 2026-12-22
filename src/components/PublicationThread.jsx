import { ArrowDown, ArrowUp, AudioLines } from 'lucide-react';
import { publications } from '../siteConfig';
import '../css/PublicationThread.css';

// Each bundle starts on the same wave and ends at its paper's link.
function Branch({ index, total }) {
  const y = (index + .5) * 160 / total;
  return <svg className="thread-branch" viewBox="0 0 360 160" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({ length: 9 }, (_, j) => {
      const offset = j - 4;
      const bend = (y - 80) * .78 + offset * 7;
      return <path key={j} opacity={j === 4 ? 1 : .35}
        strokeWidth={j === 4 ? 1.2 : .68}
        d={`M 0 ${80 + bend * .48} C 55 ${80 + bend * 1.8} 87 ${80 - bend * 1.75} 157 80
            C 198 ${80 + bend} 235 ${y + offset * 5} 291 ${y} Q 327 ${y - offset * 1.3} 360 ${y}`} />
    })}
  </svg>;
}

export function PublicationThread({ tracks }) {
  return <nav className="publication-thread" aria-label="Five featured publications">
    <div className="thread-intro">
      <a href="#research-motion">
        <AudioLines size={18} aria-hidden="true" />Research in motion<ArrowUp size={14} aria-hidden="true" />
      </a>
      <p>How can generative models <em>learn to make decisions from data?</em></p>
    </div>
    <div className="thread-branches">
      {tracks.map((track, index) => {
        const paper = publications.find(p => p.id === track.project);
        return <a key={paper.id} href={`#${paper.id}`} style={{ '--beam': track.beam, '--signal': track.color }}
          aria-label={`${paper.name} · ${track.question}`}>
          <Branch index={index} total={tracks.length} />
          <span>{paper.name}<ArrowDown size={14} aria-hidden="true" /></span>
        </a>;
      })}
    </div>
  </nav>;
}

export function DecisionHeading({ track, name }) {
  return <div className="decision-heading">
    <span className="publication-short-name">{name}</span>
    <span className="decision-question">
      <svg aria-hidden="true" width="26" height="14" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeLinecap="round">
        <path strokeWidth="1.5" d="M1 7 H4 C8 7 7 2.5 10 2.5 S13 11.5 16 11.5 S18 7 22 7 H25" />
        <path strokeWidth="1.1" opacity=".45" d="M1 7 H4 C8 7 7 10 10 10 S13 4 16 4 S18 7 22 7 H25" />
      </svg>
      {track.question}
    </span>
    <a className="decision-link" href={`#motion-${track.project}`}
      aria-label={`Explore ${name} in Research in Motion`}>
      <svg className="decision-trace" aria-hidden="true" viewBox={`0 0 ${track.values.length} 100`}
        preserveAspectRatio="none" fill="currentColor">
        {track.values.map((value, i) => {
          const height = 8 + 92 * value;
          return <rect key={i} x={i} width=".8" y={100 - height} height={height} />;
        })}
      </svg>
      In motion<ArrowUp size={13} aria-hidden="true" />
    </a>
  </div>;
}
