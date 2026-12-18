import service from '../../config/service.json';
import '../css/Service.css';

const conferenceNames = {
  ICLR: 'International Conference on Learning Representations (ICLR)',
  CVPR: 'IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)',
};

export default function Service() {
  return <section id="service" aria-labelledby="service-heading">
    <h2 className="card-title" id="service-heading"><span aria-hidden="true">🤝</span>Academic Service</h2>
    <div className="service-group">
      <h3>Conference Reviewer:</h3>
      <ul className="service-list conference-list">
        {service.conference_reviewer.map(name => <li key={name}>{conferenceNames[name] || name}</li>)}
      </ul>
    </div>
    <div className="service-group">
      <h3>Journal Reviewer:</h3>
      <ul className="service-list">
        {service.journal_reviewer.map(name => <li key={name}>{name}</li>)}
      </ul>
    </div>
  </section>;
}
