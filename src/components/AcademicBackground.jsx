import { education, isSectionVisible } from "../siteConfig";
import { Landmark } from "lucide-react";
import "../css/AcademicBackground.css";

export default function AcademicBackground() {
  if (!isSectionVisible(education)) return null;

  return <section className="academic-section" id="education" aria-labelledby="education-heading">
      <h2 className="card-title" id="education-heading"><span aria-hidden="true">🎓</span> Education</h2>
      <ol className="education-timeline">
        {education.items.map((item, index) => <li className="education-stop" key={`${item.institution}-${index}`}>
          <article className="education-entry">
            <div className="education-entry-top">
              {item.period && <p className="education-period">{item.period}</p>}
              <span className="education-logo" aria-hidden="true">
                {item.logo ? <img src={item.logo} alt="" /> : <Landmark />}
              </span>
            </div>
            <h3 className="education-institution">{item.institution}</h3>
            <div className="education-degree-row">
              {item.degree && <span className="education-degree">{item.degree}</span>}
              {item.location && <span className="education-location">{item.location}</span>}
            </div>
            {item.field && <p className="education-school">{item.field}</p>}
            {item.supervisors?.length ? <p className="education-advisor">
              {item.supervisors.length > 1 ? "Supervisors: " : "Supervisor: "}
              {item.supervisors.map((supervisor, supervisorIndex) => <span key={supervisor.url}>
                {supervisorIndex > 0 && ", "}<a href={supervisor.url} target="_blank" rel="noreferrer">{supervisor.name}</a>
              </span>)}
            </p> : item.description && <p className="education-advisor">{item.description}</p>}
          </article>
        </li>)}
      </ol>
    </section>;
}
