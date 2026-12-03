import { Fragment, useState } from "react";
import { FileText, ListFilter, RotateCcw } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { SiArxiv } from "react-icons/si";
import PublicationSlideshow from "./PublicationSlideshow";
import projectPageIcon from "../assets/logos/project-page.svg";
import "../css/Publications.css";
import { publications } from "../siteConfig";
import { defaultFilters, filterPublications, publicationFilterOptions } from "../utils/publicationFilters";

const options = publicationFilterOptions(publications);
const contributions = [
  { value: "all", label: "📄 All" },
  { value: "highlights", label: "🌟 Highlights" },
  { value: "lead", label: "🥇 Lead Contributions" },
  { value: "other", label: "📚 Others" },
];
const areas = [
  { value: "Medical Imaging", label: "Medical Imaging" },
  { value: "all", label: "All Publications" },
  { value: "Other Research", label: "Other Publications" },
];

function FilterRow({ label, children }) {
  return <div className="publication-filter-row" role="group" aria-label={`Filter by ${label.toLowerCase()}`}>
    <span className="publication-filter-label">{label}</span>
    <div className="publication-filter-options">{children}</div>
  </div>;
}

function FilterButton({ selected, onClick, children }) {
  return <button type="button" className={`publication-filter-chip${selected ? " is-selected" : ""}`}
    aria-pressed={selected} onClick={onClick}>{children}</button>;
}

export default function Publications() {
  const [filters, setFilters] = useState(defaultFilters);
  const visiblePapers = filterPublications(publications, filters);
  const isFiltered = Object.keys(defaultFilters).some(key => filters[key] !== defaultFilters[key]);
  const setFilter = (key, value) => setFilters(current => ({ ...current, [key]: value }));

  return <section id="publications" className="publications-section" aria-labelledby="publications-heading">
    <div className="publication-section-heading">
      <h2 className="card-title" id="publications-heading"><span aria-hidden="true">📚</span> Publications</h2>
      <span className="publication-result-count" role="status" aria-live="polite">
        {visiblePapers.length !== publications.length ? `${visiblePapers.length} of ${publications.length}` : publications.length} papers
      </span>
    </div>

    <div className="publication-filters">
      <FilterRow label="Contribution">
        {contributions.map(option => <FilterButton key={option.value} selected={filters.contribution === option.value}
          onClick={() => setFilter("contribution", option.value)}>{option.label}</FilterButton>)}
      </FilterRow>
      <FilterRow label="Time">
        <FilterButton selected={filters.year === "all"} onClick={() => setFilter("year", "all")}>All years</FilterButton>
        {options.years.map(year => <FilterButton key={year} selected={filters.year === year}
          onClick={() => setFilter("year", year)}>{year}</FilterButton>)}
        <button className="publication-sort" type="button" onClick={() => setFilter("sort", filters.sort === "newest" ? "oldest" : "newest")}
          aria-label={`Sort order: ${filters.sort === "newest" ? "newest" : "oldest"} first. Click to reverse.`}>
          <ListFilter size={16} aria-hidden="true" />{filters.sort === "newest" ? "Newest first" : "Oldest first"}
        </button>
      </FilterRow>
      <FilterRow label="Topic">
        <FilterButton selected={filters.topic === "all"} onClick={() => setFilter("topic", "all")}>All topics</FilterButton>
        {options.topics.map(topic => <FilterButton key={topic} selected={filters.topic === topic}
          onClick={() => setFilter("topic", topic)}>{topic}</FilterButton>)}
      </FilterRow>
      <FilterRow label="Area">
        {areas.map(area => <FilterButton key={area.value} selected={filters.area === area.value}
          onClick={() => setFilter("area", area.value)}>{area.label}</FilterButton>)}
      </FilterRow>
      {isFiltered && <button className="publication-reset" type="button" onClick={() => setFilters(defaultFilters)}>
        <RotateCcw size={14} aria-hidden="true" />Reset filters
      </button>}
    </div>

    <div className="publications-list">
      {visiblePapers.map(paper => <article className="publication-card" id={paper.id} key={paper.id}>
        <div className="publication-media">
          <div className="publication-venue">
            <span className={`venue-tag ${paper.venueType || "journal"}`}>{paper.venue}</span>
          </div>
          <PublicationSlideshow slides={paper.slides} image={paper.image} name={paper.name || paper.title} />
        </div>
        <div className="publication-content">
          {paper.name && <div className="publication-short-name">{paper.name}</div>}
          <h3 className="publication-title"><a href={paper.link} target="_blank" rel="noreferrer">{paper.title}</a></h3>
          <p className="publication-authors">{paper.authors.map((author, index) => author.strong
            ? <strong key={index}>{author.text}</strong> : <Fragment key={index}>{author.text}</Fragment>)}</p>
          {paper.tldr && <p className="publication-summary">{paper.tldr}</p>}
          <div className="publication-tags">{paper.tags.map(tag => <span className="tag-item-show" key={tag}>{tag}</span>)}</div>
          <div className="publication-links">
            <a className="paper-resource" href={paper.link} target="_blank" rel="noreferrer" aria-label={`Paper: ${paper.name || paper.title}`}>
              {paper.link.includes("arxiv.org") ? <SiArxiv aria-hidden="true" /> : <FileText aria-hidden="true" />}<span className="resource-label">Paper</span>
            </a>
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
