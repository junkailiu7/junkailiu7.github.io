import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";
import { parseConfig } from "../src/utils/parseConfig.js";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const configTypes = {
  "site.json": "site",
  "hero.json": "hero", "about.json": "about", "news.json": "news",
  "publications.json": "publications", "experience.json": "experience",
  "education.json": "education", "service.json": "service", "theme.jsonc": "theme",
};
const schema = JSON.parse(fs.readFileSync(path.join(root, "config/schemas/site.schema.json"), "utf8"));
const ajv = new Ajv({ allErrors: true, strict: false });
ajv.addSchema(schema, "site");

export function loadConfigs() {
  return Object.fromEntries(Object.keys(configTypes).map(filename => [filename,
    parseConfig(fs.readFileSync(path.join(root, "config", filename), "utf8"), `config/${filename}`, filename.endsWith(".jsonc")),
  ]));
}

export function validateConfigs(configs, assetExists = file => fs.existsSync(path.join(root, "src", file))) {
  const errors = [];
  for (const [filename, type] of Object.entries(configTypes)) {
    const validate = ajv.getSchema(`site#/$defs/${type}`);
    if (!validate(configs[filename])) {
      errors.push(...validate.errors.map(error => `config/${filename}${error.instancePath || "/"}: ${error.message} ${JSON.stringify(error.params)}`));
    }
  }
  // Do not traverse malformed data: schema diagnostics above are more useful.
  if (errors.length) return errors;

  function checkAssets(value, location) {
    if (!value || typeof value !== "object") return;
    for (const [key, item] of Object.entries(value)) {
      const at = `${location}/${key}`;
      if (["asset", "image", "logo", "profileImage", "brandLogo"].includes(key) && typeof item === "string") {
        if (item.split("/").includes("..") || !assetExists(item)) errors.push(`${at}: asset not found: ${item}`);
      } else checkAssets(item, at);
    }
  }
  for (const [filename, config] of Object.entries(configs)) checkAssets(config, `config/${filename}`);
  const ids = new Set();
  for (const [index, paper] of configs["publications.json"].entries()) {
    if (ids.has(paper.id)) errors.push(`config/publications.json/${index}/id: duplicate ID "${paper.id}"`);
    ids.add(paper.id);
  }
  return errors;
}
