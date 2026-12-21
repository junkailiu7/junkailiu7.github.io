import newsData from "../config/news.json";
import siteData from "../config/site.json";
import publicationItems from "../config/publications.json";
import experienceItems from "../config/experience.json";
import heroData from "../config/hero.json";
import aboutData from "../config/about.json";
import educationData from "../config/education.json";
import themeSource from "../config/theme.jsonc?raw";
import { parseConfig } from "./utils/parseConfig";

const theme = parseConfig(themeSource, "config/theme.jsonc", true);

// Only web-ready publication assets ship; local originals remain excluded.
const assets = import.meta.glob(["./assets/**/*", "!./assets/publications/**"], {
  eager: true,
  query: "?url",
  import: "default",
});

function resolveAsset(path) {
  if (!path) return path;
  const key = path.startsWith("assets/") ? `./${path}` : path;
  const asset = assets[key];
  if (!asset) throw new Error(`Config references an unknown asset: ${path}`);
  return asset;
}

export const newsItems = newsData.map(item => ({ ...item, segments: item.segments.map(segment => ({ ...segment, logo: resolveAsset(segment.logo) })) }));
export const site = siteData;

export const hero = {
  ...heroData,
  profileImage: resolveAsset(heroData.profileImage),
  brandLogo: resolveAsset(heroData.brandLogo),
  primaryLinks: heroData.primaryLinks.map((link) => ({
    ...link,
    url: link.asset ? resolveAsset(link.asset) : link.url,
  })),
};

export const about = aboutData;

export const education = {
  ...educationData,
  items: educationData.items.map(item => ({ ...item, logo: resolveAsset(item.logo) })),
};
export function isSectionVisible(section) {
  return section.enabled === true && Array.isArray(section.items) && section.items.length > 0;
}

export const publications = publicationItems.map(publication => {
  // Keep the Research Interests tooltips plain while supporting **emphasis** on paper cards.
  const parts = publication.tldr?.split(/\*\*([^*]+)\*\*/g);
  return {
    ...publication,
    tldr: parts?.join(""),
    tldrParts: parts?.map((text, index) => ({ text, strong: index % 2 === 1 })),
    image: resolveAsset(publication.image),
    slides: (publication.slides || []).map(slide => ({ ...slide, src: resolveAsset(slide.asset) })),
  };
});

export const experiences = experienceItems.map((experience) => ({
  ...experience,
  logo: resolveAsset(experience.logo),
}));

export function applyTheme() {
  Object.entries(theme).forEach(([name, value]) => {
    if (value) document.documentElement.style.setProperty(name, value);
  });
}
