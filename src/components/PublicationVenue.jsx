import { BookOpen, FileText, Presentation } from "lucide-react";
import { SiArxiv, SiElsevier, SiIeee } from "react-icons/si";
import iclr from "../assets/logos/iclr.svg";
import neurips from "../assets/logos/neurips.svg";
import miccai from "../assets/logos/miccai2025.png";
import tmlr from "../assets/logos/tmlr.jpg";
import "../css/PublicationVenue.css";

const elsevier = { brand: "elsevier", Icon: SiElsevier };
const marks = {
  NeurIPS: { brand: "neurips", logo: neurips },
  ICLR: { brand: "iclr", logo: iclr },
  TMLR: { brand: "tmlr", logo: tmlr },
  MICCAI: { brand: "miccai", logo: miccai },
  "arXiv preprint": { brand: "arxiv", Icon: SiArxiv },
  // Frame the IEEE diamond without repeating the adjacent wordmark.
  "IEEE TETCI": { brand: "ieee", Icon: () => <SiIeee viewBox="-0.25 8.25 7.5 7.5" /> },
  "Information Fusion": elsevier,
  "Neural Networks": elsevier,
  "Knowledge-Based Systems": elsevier,
};
const typeIcons = { conference: Presentation, journal: BookOpen, preprint: FileText };

export default function PublicationVenue({ venue, type = "journal", year }) {
  const name = year ? venue.replace(/(?: ·)? \d{4}$/, "") : venue;
  const { brand, logo, Icon = typeIcons[type] || BookOpen } = marks[name] || {};
  return <div className={`venue-tag ${type}`} data-brand={brand}>
    <span className="venue-mark" aria-hidden="true">
      {logo ? <img src={logo} alt="" /> : <Icon />}
    </span>
    <span className="venue-name">{name}</span>{" "}
    {year && <time className="venue-year" dateTime={String(year)}>{year}</time>}
  </div>;
}
