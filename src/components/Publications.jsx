import { Fragment, useState } from "react";
import {
  ArrowDownWideNarrow, ArrowUpNarrowWide, BookOpen, CalendarDays, Files, FileText, Layers,
  LibraryBig, Medal, Presentation, RotateCcw, Star, Tags, UsersRound,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { SiArxiv } from "react-icons/si";
import PublicationSlideshow from "./PublicationSlideshow";
import projectPageIcon from "../assets/logos/project-page.svg";
import "../css/Publications.css";
import { publications } from "../siteConfig";
import { defaultFilters, filterPublications, publicationFilterOptions } from "../utils/publicationFilters";

const options = publicationFilterOptions(publications);
const contributions = [
  { value: "all", label: "All", icon: Files },
  { value: "highlights", label: "Highlights", icon: Star },
  { value: "lead", label: "Lead Contributions", icon: Medal },
  { value: "other", label: "Others", icon: LibraryBig },
];
const areas = [
  { value: "Medical Imaging", label: "Medical Imaging" },
  { value: "all", label: "All Publications" },
  { value: "Other Research", label: "Other Publications" },
];

function FilterRow(props) {
  const { label, icon: Icon, action, children } = props;
  return <div className={`publication-filter-row filter-${label.toLowerCase()}`} role="group" aria-label={`Filter by ${label.toLowerCase()}`}>
    <span className="publication-filter-label"><Icon size={16} aria-hidden="true" />{label}</span>
    <div className="publication-filter-options">{children}</div>
    {action}
  </div>;
}

function FilterButton({ selected, onClick, children }) {
  return <button type="button" className={`publication-filter-chip${selected ? " is-selected" : ""}`}
    aria-pressed={selected} onClick={onClick}>{children}</button>;
}

const venueIcons = { conference: Presentation, journal: BookOpen, preprint: FileText };

function VenueTag({ type = "journal", children }) {
  const Icon = venueIcons[type] || BookOpen;
  return <div className="publication-venue">
    <span className={`venue-tag ${type}`}>
      <Icon size={15} aria-hidden="true" />
      <span>{children}</span>
    </span>
  </div>;
}

export default function Publications() {
  const [filters, setFilters] = useState(defaultFilters);
  const visiblePapers = filterPublications(publications, filters);
  const isFiltered = Object.keys(defaultFilters).some(key => filters[key] !== defaultFilters[key]);
  const setFilter = (key, value) => setFilters(current => ({ ...current, [key]: value }));
  const newestFirst = filters.sort === "newest";
  const SortIcon = newestFirst ? ArrowDownWideNarrow : ArrowUpNarrowWide;

  return <section id="publications" className="publications-section" aria-labelledby="publications-heading">
    <div className="publication-section-heading">
      <h2 className="card-title" id="publications-heading"><span aria-hidden="true">📚</span> Publications</h2>
      <span className="publication-result-count" role="status" aria-live="polite">
        {visiblePapers.length !== publications.length ? `${visiblePapers.length} of ${publications.length}` : publications.length} papers
      </span>
    </div>

    <div className="publication-filters">
      <FilterRow label="Contribution" icon={UsersRound} action={isFiltered &&
        <button className="publication-reset" type="button" onClick={() => setFilters(defaultFilters)}>
          <RotateCcw size={14} aria-hidden="true" />Reset filters
        </button>}>
        {contributions.map(item => <FilterButton key={item.value} selected={filters.contribution === item.value}
          onClick={() => setFilter("contribution", item.value)}>
          <item.icon size={14} aria-hidden="true" />{item.label}
        </FilterButton>)}
      </FilterRow>
      <FilterRow label="Time" icon={CalendarDays} action={
        <button className="publication-sort" type="button" onClick={() => setFilter("sort", newestFirst ? "oldest" : "newest")}
          aria-label={`Sort order: ${newestFirst ? "newest" : "oldest"} first. Click to reverse.`}>
          <SortIcon size={15} aria-hidden="true" />{newestFirst ? "Newest first" : "Oldest first"}
        </button>}>
        <FilterButton selected={filters.year === "all"} onClick={() => setFilter("year", "all")}>All years</FilterButton>
        {options.years.map(year => <FilterButton key={year} selected={filters.year === year}
          onClick={() => setFilter("year", year)}>{year}</FilterButton>)}
      </FilterRow>
      <FilterRow label="Topic" icon={Tags}>
        <FilterButton selected={filters.topic === "all"} onClick={() => setFilter("topic", "all")}>All topics</FilterButton>
        {options.topics.map(topic => <FilterButton key={topic} selected={filters.topic === topic}
          onClick={() => setFilter("topic", topic)}>{topic}</FilterButton>)}
      </FilterRow>
      <FilterRow label="Area" icon={Layers}>
        {areas.map(area => <FilterButton key={area.value} selected={filters.area === area.value}
          onClick={() => setFilter("area", area.value)}>{area.label}</FilterButton>)}
      </FilterRow>
    </div>

    <div className="publications-list">
      {visiblePapers.map(paper => <article className="publication-card" id={paper.id} key={paper.id}>
        <div className="publication-media">
          <VenueTag type={paper.venueType}>{paper.venue}</VenueTag>
          <PublicationSlideshow slides={paper.slides} image={paper.image} name={paper.name || paper.title} />
        </div>
        <div className="publication-content">
          {paper.name && <div className="publication-short-name">{paper.name}</div>}
          <h3 className="publication-title"><a href={paper.link || paper.projectUrl} target="_blank" rel="noreferrer">{paper.title}</a></h3>
          <p className="publication-authors">{paper.authors.map((author, index) => author.strong
            ? <strong key={index}>{author.text}</strong> : <Fragment key={index}>{author.text}</Fragment>)}</p>
          {paper.tldr && <p className="publication-summary">{paper.tldr}</p>}
          <div className="publication-links">
            {paper.link && <a className="paper-resource" href={paper.link} target="_blank" rel="noreferrer" aria-label={`Paper: ${paper.name || paper.title}`}>
              {paper.link.includes("arxiv.org") ? <SiArxiv aria-hidden="true" /> : <FileText aria-hidden="true" />}<span className="resource-label">Paper</span>
            </a>}
            {paper.projectUrl && <a className="project-resource" href={paper.projectUrl} target="_blank" rel="noreferrer" aria-label={`Project: ${paper.name || paper.title}`}><img className="project-page-icon" src={projectPageIcon} alt="" aria-hidden="true" /><span className="resource-label">Project</span></a>}
            {paper.codeUrl && <a className="code-resource" href={paper.codeUrl} target="_blank" rel="noreferrer" aria-label={`Code: ${paper.name || paper.title}`}><FaGithub aria-hidden="true" /><span className="resource-label">Code</span></a>}
          </div>
        </div>
      </article>)}
      {visiblePapers.length === 0 && <div className="publication-empty-state">
        <h3>No papers match this combination.</h3>
        <p>Try another year, topic, or research area.</p>
        <button type="button" onClick={() => setFilters({ ...defaultFilters, area: "all" })}>Show all publications</button>
      </div>}
    </div>
  </section>;
}
