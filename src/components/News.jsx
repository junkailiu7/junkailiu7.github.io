import { newsItems } from '../siteConfig';
import '../css/News.css';
function Segment({ segment }) {
  const text = <>{segment.logo && <img className="news-logo" src={segment.logo} alt="" />}{segment.text}</>;
  if (segment.href) return <a href={segment.href} target={segment.href.startsWith('#') ? undefined : '_blank'} rel="noreferrer">{text}</a>;
  return segment.strong ? <strong>{text}</strong> : text;
}
export default function News() {
  return <section id="news" className="news-section" aria-labelledby="news-heading">
    <h2 className="card-title" id="news-heading"><span aria-hidden="true">🔥</span> News</h2>
    <ul className="news-list">{newsItems.map((item, i) => <li key={`${item.date}-${i}`}>
      <time className="news-time" dateTime={item.date.replace('.', '-')}>{item.date}</time>
      <span className="news-emoji" aria-hidden="true">{item.emoji}</span>
      <div className="news-content">{item.segments.map((s,j) => <Segment segment={s} key={j} />)}</div>
    </li>)}</ul>
  </section>;
}
