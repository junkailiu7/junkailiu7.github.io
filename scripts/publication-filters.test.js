import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { defaultFilters, filterPublications, filtersForPaper, publicationFilterOptions } from "../src/utils/publicationFilters.js";

const papers = [
  { id: "a", year: 2026, tags: ["Diffusion", "3D Vision"], area: "Medical Imaging", contribution: "lead", highlight: true },
  { id: "b", year: 2024, tags: ["Graphs"], area: "Other Research", contribution: "other", highlight: false },
  { id: "c", year: 2025, tags: ["3D Vision"], area: "Medical Imaging", contribution: "lead", highlight: false },
  { id: "d", year: 2026, tags: ["Pretraining"], area: "Medical Imaging", contribution: "lead", highlight: true },
];

const configuredPublications = JSON.parse(readFileSync(new URL("../config/publications.json", import.meta.url), "utf8"));
const medicalTail = ["pa-bfe", "layersreg"];
const lead2026 = ["cardiofad", "volumeprobe", "copedit", "spira", "meduet"];
const medicalIds = ["streamrefine", ...lead2026, "sagcnet", ...medicalTail];
const otherIds = ["drugxas", "drmahgc", "attentionmgt-dta", "amdgt"];

test("following a paper link clears only incompatible filters", () => {
  const current = { ...defaultFilters, area: "Other Research", contribution: "highlights", topic: "Video Generation", year: 2026, sort: "oldest" };
  const spira = configuredPublications.find(paper => paper.id === "spira");
  const next = filtersForPaper(spira, current);
  assert.deepEqual(next, { ...defaultFilters, contribution: "highlights", year: 2026, sort: "oldest" });
  assert.ok(filterPublications(configuredPublications, next).includes(spira));
  assert.deepEqual(filtersForPaper(spira, { ...defaultFilters, contribution: "other", year: 2027 }), defaultFilters);
});

test("the default medical list starts with StreamRefine and CardioFAD and ends with PA-BFE and LayersReg", () => {
  const visible = filterPublications(configuredPublications).map(paper => paper.id);
  assert.deepEqual(visible, medicalIds);
  assert.ok(otherIds.every(id => !visible.includes(id)));
  assert.deepEqual(filterPublications(configuredPublications, { ...defaultFilters, sort: "oldest" }).map(paper => paper.id),
    ["sagcnet", ...lead2026, "streamrefine", "layersreg", "pa-bfe"]);
});

test("StreamRefine appears under both generation topics and the 2027 year filter", () => {
  for (const topic of ["Image Generation", "Video Generation"]) {
    const visible = filterPublications(configuredPublications, { ...defaultFilters, topic, year: 2027 });
    assert.deepEqual(visible.map(paper => paper.id), ["streamrefine"]);
  }
  assert.deepEqual(filterPublications(configuredPublications, { ...defaultFilters, topic: "Video Generation" })
    .map(paper => paper.id), ["streamrefine", "cardiofad"]);
  assert.deepEqual(filterPublications(configuredPublications, { ...defaultFilters, year: 2027 })
    .map(paper => paper.id), ["streamrefine", "pa-bfe"]);
});

test("All Publications stays chronological and Other Research contains four papers", () => {
  const newest = filterPublications(configuredPublications, { ...defaultFilters, area: "all" });
  assert.deepEqual(newest.map(paper => paper.id), ["streamrefine", "pa-bfe", ...lead2026, "layersreg", "sagcnet", ...otherIds]);
  const oldest = filterPublications(configuredPublications, { ...defaultFilters, area: "all", sort: "oldest" });
  assert.deepEqual(oldest.map(paper => paper.id), ["drmahgc", "attentionmgt-dta", "amdgt", "sagcnet", "drugxas", ...lead2026, "layersreg", "streamrefine", "pa-bfe"]);
  const otherResearch = filterPublications(configuredPublications, { ...defaultFilters, area: "Other Research" });
  assert.equal(otherResearch.length, 4);
  assert.deepEqual(new Set(otherResearch.map(paper => paper.id)), new Set(otherIds));
});

test("contribution All does not expand the default scope, and reset restores the medical scope", () => {
  const contributionAll = { ...defaultFilters, contribution: "all" };
  assert.equal(filterPublications(configuredPublications, contributionAll).length, medicalIds.length);
  assert.deepEqual(filterPublications(configuredPublications, defaultFilters).map(paper => paper.id), medicalIds);
});

test("the topic filter places image generation between video generation and diffusion models", () => {
  const { topics } = publicationFilterOptions(configuredPublications);
  assert.deepEqual(topics.slice(0, 3), ["Video Generation", "Image Generation", "Diffusion Models"]);
});

test("Others includes graph learning, registration and explicitly grouped papers within the selected area", () => {
  const { topics } = publicationFilterOptions(configuredPublications);
  assert.equal(topics.at(-1), "Others");
  assert.ok(!topics.includes("Graph Learning") && !topics.includes("Image Registration"));
  const others = { ...defaultFilters, topic: "Others" };
  assert.deepEqual(filterPublications(configuredPublications, others).map(p => p.id), ["sagcnet", ...medicalTail]);
  assert.deepEqual(filterPublications(configuredPublications, { ...others, area: "all" }).map(p => p.id),
    [...medicalTail, "sagcnet", ...otherIds]);
  assert.ok(filterPublications(configuredPublications, { ...defaultFilters, topic: "Image Generation" }).some(p => p.id === "sagcnet"));
});

test("medicalLast is scoped to Medical Imaging and keeps stable chronological groups", () => {
  const marked = [
    { ...papers[0], id: "last-old", year: 2023, medicalLast: true },
    ...papers,
    { ...papers[0], id: "last-new", year: 2027, medicalLast: true },
    { ...papers[0], id: "same-year", medicalLast: false },
  ];
  assert.deepEqual(filterPublications(marked).map(paper => paper.id), ["a", "d", "same-year", "c", "last-new", "last-old"]);
  assert.deepEqual(filterPublications(marked, { ...defaultFilters, sort: "oldest" }).map(paper => paper.id), ["c", "a", "d", "same-year", "last-old", "last-new"]);
  assert.deepEqual(filterPublications(marked, { ...defaultFilters, area: "all" }).map(paper => paper.id), ["last-new", "a", "d", "same-year", "c", "b", "last-old"]);
  assert.deepEqual(marked.map(paper => paper.id), ["last-old", "a", "b", "c", "d", "last-new", "same-year"]);
});

test("LayersReg and PA-BFE honor contribution, year, area and topic filters", () => {
  const others = { ...defaultFilters, contribution: "other", topic: "Others" };
  assert.deepEqual(filterPublications(configuredPublications, others).map(paper => paper.id), medicalTail);
  assert.deepEqual(filterPublications(configuredPublications, { ...others, year: 2027 }).map(paper => paper.id), ["pa-bfe"]);
  assert.deepEqual(filterPublications(configuredPublications, { ...others, year: 2026 }).map(paper => paper.id), ["layersreg"]);
  assert.deepEqual(filterPublications(configuredPublications, { ...others, year: 2025 }), []);
  for (const year of [2026, 2027]) {
    assert.deepEqual(filterPublications(configuredPublications, { ...others, year, contribution: "lead" }), []);
    assert.deepEqual(filterPublications(configuredPublications, { ...others, year, area: "Other Research" }), []);
  }
  assert.equal(filterPublications(configuredPublications, { ...defaultFilters, contribution: "lead" }).length, 7);
});

test("publication filters combine contribution, year, topic, and area", () => {
  const filters = { ...defaultFilters, contribution: "lead", year: 2026, topic: "3D Vision", area: "Medical Imaging" };
  assert.deepEqual(filterPublications(papers, filters).map(paper => paper.id), ["a"]);
  assert.deepEqual(filterPublications(papers, { ...filters, contribution: "other" }), []);
  assert.deepEqual(filterPublications(papers, { ...filters, area: "Other Research" }), []);
});

test("highlights and other contributions honor the chosen area", () => {
  assert.deepEqual(filterPublications(papers, { ...defaultFilters, contribution: "highlights" }).map(paper => paper.id), ["a", "d"]);
  assert.deepEqual(filterPublications(papers, { ...defaultFilters, contribution: "other" }), []);
  assert.deepEqual(filterPublications(papers, { ...defaultFilters, contribution: "other", area: "all" }).map(paper => paper.id), ["b"]);
});

test("sorting is stable for the same year and never mutates the source", () => {
  assert.deepEqual(filterPublications(papers, { ...defaultFilters, area: "all" }).map(paper => paper.id), ["a", "d", "c", "b"]);
  assert.deepEqual(filterPublications(papers, { ...defaultFilters, area: "all", sort: "oldest" }).map(paper => paper.id), ["b", "c", "a", "d"]);
  assert.deepEqual(filterPublications(papers, { ...defaultFilters, sort: "oldest" }).map(paper => paper.id), ["c", "a", "d"]);
  assert.deepEqual(papers.map(paper => paper.id), ["a", "b", "c", "d"]);
});

test("filter choices derive from all publications without duplicate topics", () => {
  assert.deepEqual(publicationFilterOptions(papers), {
    years: [2026, 2025, 2024], topics: ["Diffusion", "3D Vision", "Graphs", "Pretraining"],
    areas: ["Medical Imaging", "Other Research"],
  });
});
