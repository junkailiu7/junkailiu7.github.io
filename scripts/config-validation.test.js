import test from "node:test";
import assert from "node:assert/strict";
import { loadConfigs, validateConfigs } from "./config-validation.js";
import { parseConfig } from "../src/utils/parseConfig.js";

test("current configuration and asset references are valid", () => {
  assert.deepEqual(validateConfigs(loadConfigs()), []);
});
test("JSONC supports comments without corrupting strings", () => {
  const source = '{ // heading\n "url": "https://example.com/*keep*/", /* note */ "value": 1 }';
  assert.equal(parseConfig(source, "theme.jsonc", true).url, "https://example.com/*keep*/");
  assert.throws(() => parseConfig(source, "content.json"), /content.json:1:/);
  assert.throws(() => parseConfig('{"value":}', "broken.json"), /broken.json:1:/);
});
test("missing required fields report their file and location", () => {
  const config = loadConfigs();
  delete config["hero.json"].primaryLinks;
  assert.match(validateConfigs(config).join("\n"), /hero.json.*primaryLinks/);
});
test("duplicate publication IDs are rejected", () => {
  const config = loadConfigs();
  config["publications.json"][1].id = config["publications.json"][0].id;
  const errors = validateConfigs(config).join("\n");
  assert.match(errors, /duplicate ID/);
});
test("a publication can link to just its project, but needs a paper or project URL", () => {
  const config = loadConfigs();
  const paper = config["publications.json"][0];
  delete paper.link;
  assert.deepEqual(validateConfigs(config), []);
  delete paper.projectUrl;
  assert.match(validateConfigs(config).join("\n"), /publications.json\/0.*projectUrl/);
});
test("missing publication assets are rejected", () => {
  const config = loadConfigs();
  config["publications.json"][0].slides[0].asset = "assets/missing-publication.webp";
  assert.match(validateConfigs(config).join("\n"), /asset not found: assets\/missing-publication.webp/);
});
test("unknown configuration keys are rejected", () => {
  const config = loadConfigs();
  config["education.json"].enable = true;
  assert.match(validateConfigs(config).join("\n"), /additionalProperty.*enable/);
});
