import { FaGithub, FaLinkedin, FaOrcid } from 'react-icons/fa';
import { FaGoogleScholar } from 'react-icons/fa6';
import { Mail, MapPin, Landmark, FileText } from 'lucide-react';
import { hero } from '../siteConfig';
import '../css/Hero.css';

const icons = { email: Mail, github: FaGithub, scholar: FaGoogleScholar, linkedin: FaLinkedin, orcid: FaOrcid };
export default function Hero() {
  return <aside className="hero-grid" aria-label="Profile">
    <div className="portrait-frame">
      {hero.profileImage ? <img src={hero.profileImage} alt={hero.name} className="profile-pic" /> : <div className="portrait-placeholder" aria-label="Portrait reserved" />}
    </div>
    <div className="hero-meta">
      <h1 className="meta-name">{hero.name}</h1>
      <p className="profile-role">{hero.title}</p>
      <p className="profile-institution">University of Birmingham</p>
      <div className="profile-location"><MapPin size={15} aria-hidden="true" /> Birmingham, UK</div>
      <div className="profile-rule" />
      <a className="profile-email" href="mailto:liujk1997@gmail.com">liujk1997@gmail.com</a>
      <div className="contact-small">{hero.socialLinks.map(item => {
        const Icon = icons[item.icon] || Landmark;
        return <a key={item.label} href={item.url} target={item.icon === 'email' ? undefined : '_blank'} rel="noreferrer" aria-label={item.label} title={item.label} className="icon-link"><Icon aria-hidden="true" /></a>;
      })}
        {hero.primaryLinks.map(link => <a key={link.label} className="icon-link" href={link.url} target="_blank" rel="noreferrer" aria-label={link.label} title={link.label}><FileText aria-hidden="true" /></a>)}
      </div>
    </div>
  </aside>;
}
