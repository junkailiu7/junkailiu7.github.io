export const defaultFilters = Object.freeze({ contribution: "all", year: "all", topic: "all", area: "Medical Imaging", sort: "newest" });

function topicForTag(tag) {
  return tag === "Graph Learning" || tag === "Image Registration" ? "Others" : tag;
}

const leadingTopics = ["Video Generation", "Image Generation", "Diffusion Models"];

export function publicationFilterOptions(papers) {
  const topics = new Set(papers.flatMap(paper => paper.tags).map(topicForTag));
  if (topics.delete("Others")) topics.add("Others"); // Keep the combined option last.
  return {
    years: [...new Set(papers.map(paper => paper.year))].sort((a, b) => b - a),
    topics: [
      ...leadingTopics.filter(topic => topics.has(topic)),
      ...[...topics].filter(topic => !leadingTopics.includes(topic)),
    ],
    areas: [...new Set(papers.map(paper => paper.area))],
  };
}

export function filterPublications(papers, filters = defaultFilters) {
  return papers.filter(paper => {
    const contributionMatch = filters.contribution === "all"
      || (filters.contribution === "highlights" ? paper.highlight : paper.contribution === filters.contribution);
    return contributionMatch
      && (filters.year === "all" || paper.year === filters.year)
      && (filters.topic === "all" || paper.tags.some(tag => topicForTag(tag) === filters.topic))
      && (filters.area === "all" || paper.area === filters.area);
  }).sort((a, b) => {
    if (filters.area === "Medical Imaging") {
      if (filters.sort === "newest") {
        const pinned = Number(b.medicalFirst === true) - Number(a.medicalFirst === true);
        if (pinned) return pinned;
      }
      const placement = Number(a.medicalLast === true) - Number(b.medicalLast === true);
      if (placement) return placement;
    }
    return filters.sort === "oldest" ? a.year - b.year : b.year - a.year;
  });
}
