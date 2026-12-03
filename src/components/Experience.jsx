import { experiences } from '../siteConfig';
import '../css/Experience.css';
export default function Experience() {
  return <section id="experience" aria-labelledby="experience-heading">
    <h2 className="card-title" id="experience-heading"><span aria-hidden="true">💼</span>Research Experience</h2>
    <div className="experience-timeline">{experiences.map(item => <article className="research-record" key={item.organization}>
      <div className="record-heading"><h3>{item.organization}</h3><span>{item.period}</span></div>
      <p className="record-role"><span className="record-role-label">{item.role}</span> <span>· {item.location}</span></p>
      <ul>{item.details.map(detail => <li key={detail.label}><strong>{detail.label}.</strong> {detail.text}</li>)}</ul>
    </article>)}</div>
  </section>;
}
