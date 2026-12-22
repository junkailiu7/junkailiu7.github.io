import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDownWideNarrow, ArrowUpNarrowWide, CalendarDays, Files, FileText, Layers,
  ChevronDown, LibraryBig, Medal, RotateCcw, SlidersHorizontal, Star, Tags, UsersRound,
} from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { SiArxiv } from "react-icons/si";
import PublicationSlideshow from "./PublicationSlideshow";
import PublicationVenue from "./PublicationVenue";
import { DecisionHeading, PublicationThread } from "./PublicationThread";
import projectPageIcon from "../assets/logos/project-page.svg";
import "../css/Publications.css";
import { publications } from "../siteConfig";
import { watchResearchLinks } from "../utils/researchLinks";
import { defaultFilters, filterPublications, filtersForPaper, publicationFilterOptions } from "../utils/publicationFilters";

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

function TextParts({ parts }) {
  return parts.map((part, index) => part.strong
    ? <strong key={index}>{part.text}</strong> : <Fragment key={index}>{part.text}</Fragment>);
}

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

function PublicationCard({ paper, track }) {
  return <article className={`publication-card${track ? " has-decision" : ""}`} id={paper.id}
    style={track && { "--signal": track.color }} tabIndex={-1} aria-labelledby={`title-${paper.id}`}>
    <div className="publication-media">
      <PublicationVenue venue={paper.venue} type={paper.venueType} year={paper.year} />
      <PublicationSlideshow slides={paper.slides} image={paper.image} name={paper.name || paper.title} />
    </div>
    <div className="publication-content">
      {track ? <DecisionHeading track={track} name={paper.name} /> :
        paper.name && <div className="publication-short-name">{paper.name}</div>}
      <h3 className="publication-title" id={`title-${paper.id}`}><a href={paper.link || paper.projectUrl} target="_blank" rel="noreferrer">{paper.title}</a></h3>
      <p className="publication-authors"><TextParts parts={paper.authors} /></p>
      {paper.tldr && <p className="publication-summary"><TextParts parts={paper.tldrParts} /></p>}
      <div className="publication-links">
        {paper.link && <a className="paper-resource" href={paper.link} target="_blank" rel="noreferrer" aria-label={`Paper: ${paper.name || paper.title}`}>
          {paper.link.includes("arxiv.org") ? <SiArxiv aria-hidden="true" /> : <FileText aria-hidden="true" />}<span className="resource-label">Paper</span>
        </a>}
        {paper.projectUrl && <a className="project-resource" href={paper.projectUrl} target="_blank" rel="noreferrer" aria-label={`Project: ${paper.name || paper.title}`}><img className="project-page-icon" src={projectPageIcon} alt="" aria-hidden="true" /><span className="resource-label">Project</span></a>}
        {paper.codeUrl && <a className="code-resource" href={paper.codeUrl} target="_blank" rel="noreferrer" aria-label={`Code: ${paper.name || paper.title}`}><FaGithub aria-hidden="true" /><span className="resource-label">Code</span></a>}
      </div>
    </div>
  </article>;
}

export default function Publications({ tracks }) {
  const [filters, setFilters] = useState(defaultFilters);
  const [expanded, setExpanded] = useState(false);
  const pendingPaper = useRef(null);
  const visiblePapers = filterPublications(publications, filters);
  const decisions = new Map(tracks.map(track => [track.project, track]));
  const showThread = tracks.every(track => visiblePapers.some(paper => paper.id === track.project));
  const isFiltered = Object.keys(defaultFilters).some(key => filters[key] !== defaultFilters[key]);
  const setFilter = (key, value) => setFilters(current => ({ ...current, [key]: value }));
  const newestFirst = filters.sort === "newest";
  const SortIcon = newestFirst ? ArrowDownWideNarrow : ArrowUpNarrowWide;

  useEffect(() => watchResearchLinks((id, initial) => {
    const paper = publications.find(p => p.id === id);
    if (!paper && id !== "publications") return;
    const target = document.getElementById(id);
    if (!target && paper) {
      pendingPaper.current = id;
      setFilters(current => filtersForPaper(paper, current));
    } else if (initial) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: "instant" });
    }
  }), []);

  useLayoutEffect(() => {
    if (!pendingPaper.current) return;
    const target = document.getElementById(pendingPaper.current);
    pendingPaper.current = null;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView();
  }, [filters]);

  return <section id="publications" className="publications-section" aria-labelledby="publications-heading">
    <div className="publication-section-heading">
      <h2 className="card-title" id="publications-heading"><span aria-hidden="true">📚</span> Publications</h2>
      <div className="publication-tools">
        <span className="publication-result-count" role="status" aria-live="polite">
          {!expanded && !isFiltered && <>{filters.area} · </>}
          {visiblePapers.length !== publications.length ? `${visiblePapers.length} of ${publications.length}` : publications.length} {visiblePapers.length === 1 ? 'paper' : 'papers'}
        </span>
        <button type="button" className="filter-toggle" aria-controls="publication-filters"
          aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>
          <SlidersHorizontal size={15} aria-hidden="true" />Filters<ChevronDown size={14} aria-hidden="true" />
        </button>
      </div>
    </div>

    {!expanded && isFiltered && <div className="filter-summary">
      <span>{[contributions.find(c => c.value === filters.contribution && c.value !== "all")?.label,
        areas.find(a => a.value === filters.area)?.label, filters.year !== "all" && filters.year,
        filters.topic !== "all" && filters.topic, !newestFirst && "Oldest first"].filter(Boolean).join(" · ")}</span>
      <button type="button" onClick={() => setFilters(defaultFilters)}><RotateCcw size={14} aria-hidden="true" />Reset filters</button>
    </div>}
    <div className="publication-filters" id="publication-filters" hidden={!expanded}>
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

    {showThread && <PublicationThread tracks={tracks} />}
    <div className="publications-list">
      {visiblePapers.map(paper => <PublicationCard key={paper.id} paper={paper} track={decisions.get(paper.id)} />)}
      {visiblePapers.length === 0 && <div className="publication-empty-state">
        <h3>No papers match this combination.</h3>
        <p>Try another year, topic, or research area.</p>
        <button type="button" onClick={() => setFilters({ ...defaultFilters, area: "all" })}>Show all publications</button>
      </div>}
    </div>
  </section>;
}
