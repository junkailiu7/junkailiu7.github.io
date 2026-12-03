export const defaultFilters = Object.freeze({ contribution: "all", year: "all", topic: "all", area: "Medical Imaging", sort: "newest" });

export function publicationFilterOptions(papers) {
  return {
    years: [...new Set(papers.map(paper => paper.year))].sort((a, b) => b - a),
    topics: [...new Set(papers.flatMap(paper => paper.tags))],
    areas: [...new Set(papers.map(paper => paper.area))],
  };
}

export function filterPublications(papers, filters = defaultFilters) {
  return papers.filter(paper => {
    const contributionMatch = filters.contribution === "all"
      || (filters.contribution === "highlights" ? paper.highlight : paper.contribution === filters.contribution);
    return contributionMatch
      && (filters.year === "all" || paper.year === filters.year)
      && (filters.topic === "all" || paper.tags.includes(filters.topic))
      && (filters.area === "all" || paper.area === filters.area);
  }).sort((a, b) => {
    if (filters.area === "Medical Imaging") {
      const placement = Number(a.medicalLast === true) - Number(b.medicalLast === true);
      if (placement) return placement;
    }
    return filters.sort === "oldest" ? a.year - b.year : b.year - a.year;
  });
}
