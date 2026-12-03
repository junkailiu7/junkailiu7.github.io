import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadConfigs, validateConfigs } from "./config-validation.js";
import { parseConfig } from "../src/utils/parseConfig.js";

// Mutation tests exercise the template's supported layouts independently of the
// homepage owner's content and optional media. Each test gets a fresh copy.
const templateConfigs = JSON.parse(readFileSync(new URL("./fixtures/template-configs.json", import.meta.url), "utf8"));
const loadFixture = () => structuredClone(templateConfigs);
const validateFixture = (config, assetExists = () => true) => validateConfigs(config, assetExists);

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
  const config = loadFixture();
  delete config["hero.json"].primaryLinks;
  assert.match(validateFixture(config).join("\n"), /hero.json.*primaryLinks/);
});
test("duplicate publication IDs and unknown preview IDs are rejected", () => {
  const config = loadFixture();
  config["publications.json"][1].id = config["publications.json"][0].id;
  const errors = validateFixture(config).join("\n");
  assert.match(errors, /duplicate ID/);
  assert.match(errors, /leaf: no publication/);
});
test("publications without custom previews are valid", () => {
  const config = loadFixture();
  config["publication-previews.json"] = {};
  assert.deepEqual(validateFixture(config), []);
});
test("missing assets and invalid chart values are rejected", () => {
  const config = loadFixture();
  config["publication-previews.json"]["dpc-vqa"].rows[0].value = "2";
  const errors = validateFixture(config, () => false).join("\n");
  assert.match(errors, /asset not found/);
  assert.match(errors, /rows\/0\/value/);
});
test("layout-specific fields and unknown keys are checked", () => {
  const config = loadFixture();
  delete config["publication-previews.json"].leaf.ablationRows;
  assert.match(validateFixture(config).join("\n"), /ablationRows: required/);
  config["education.json"].enable = true;
  assert.match(validateFixture(config).join("\n"), /additionalProperty.*enable/);
});

test("fixed templates support minimal basic, narrative and legacy layout configs", () => {
  const config = loadFixture();
  const original = config["publication-previews.json"]["dpc-vqa"];
  config["publication-previews.json"]["dpc-vqa"] = { template: "basic", abstractExpanded: true };
  assert.deepEqual(validateFixture(config), []);
  config["publication-previews.json"]["dpc-vqa"] = {
    template: "narrative", takeaway: original.takeaway, intro: original.intro,
    headline: original.headline, method: original.method, figure: original.figure,
    figureCaption: original.figureCaption, steps: original.steps,
    blendFigureBackground: false, labels: { idea: "Research question" },
  };
  assert.deepEqual(validateFixture(config), []);
  delete config["publication-previews.json"]["dpc-vqa"].figure;
  assert.match(validateFixture(config).join("\n"), /figure: required for narrative/);
  config["publication-previews.json"]["dpc-vqa"] = { ...original, layout: original.template };
  delete config["publication-previews.json"]["dpc-vqa"].template;
  assert.deepEqual(validateFixture(config), []);
});
