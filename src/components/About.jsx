import { about, hero } from '../siteConfig';
import ResearchMotion from './ResearchMotion';
import '../css/About.css';

export default function About({ tracks, sample, onResample }) {
  const cv = hero.primaryLinks.find(link => link.label === 'Curriculum Vitae');
  return <section className="about" id="about" aria-labelledby="about-heading">
    <div className="intro-text">
      {about.paragraphs.map((paragraph, i) => <p key={i} className={i === 0 ? 'intro-bio' : undefined}>
        {i === 0 && <><span className="intro-greeting" id="about-heading">Hi, I’m Junkai.</span> <span className="wave" aria-hidden="true">👋</span>{' '}</>}
        {paragraph.map((s, j) => s.href ? <a key={j} href={s.href} target="_blank" rel="noreferrer">{s.strong ? <strong>{s.text}</strong> : s.text}</a> : s.strong ? <strong key={j}>{s.text}</strong> : <span key={j}>{s.text}</span>)}
      </p>)}
      {about.researchThread && <p className="research-thread">{about.researchThread}</p>}
    </div>
    <aside className="internship-banner" aria-labelledby="internship-heading">
      <div className="internship-symbol" aria-hidden="true">✦</div>
      <div><h3 id="internship-heading">Looking for 2027 Research Internships</h3>
        <p>I’m seeking research opportunities in <strong>Generative AI / Video Generation</strong>. If my work could be a good fit, please <a href="mailto:liujk1997@gmail.com">email me</a> or take a look at my <a href={cv.url} target="_blank" rel="noreferrer">CV</a>.</p>
      </div>
    </aside>
    <ResearchMotion tracks={tracks} sample={sample} onResample={onResample} />
  </section>;
}
