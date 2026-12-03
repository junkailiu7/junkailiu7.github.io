import { readFile, writeFile, rename, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isVisitorConfigurationReady, readCounter } from "../src/utils/visitorStats.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const readJson = async file => JSON.parse(await readFile(file, "utf8"));
const pause = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

/** Reads counters only. A failed or partial collection never replaces the existing snapshot. */
export async function collectVisitorStats(options = {}) {
  const config = options.config ?? await readJson(path.join(root, "config/visitors.json"));
  if (config.enabled !== true) return { status: "disabled", written: false };
  if (!isVisitorConfigurationReady(config)) throw new Error("Configure productionHost, namespace, and an HTTPS apiBase before collecting visitors.");

  const centers = options.countryCenters ?? await readJson(path.join(root, "src/data/countryCenters.json"));
  const codes = Object.keys(centers).filter(code => /^[A-Z]{2}$/.test(code)).sort();
  if (!codes.length) throw new Error("No country centers available; the snapshot was preserved.");
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const wait = options.wait ?? pause;
  const total = await readCounter(config, "total", fetchImpl);
  const countries = [];
  for (const code of codes) {
    await wait(500); // At most 20 requests per 10 seconds, below the documented 30-request limit.
    const count = await readCounter(config, `country-${code}`, fetchImpl);
    if (count > 0) countries.push({ code, count });
  }
  const snapshot = {
    total,
    updatedAt: (options.now ? new Date(options.now()) : new Date()).toISOString(),
    countries: countries.sort((a, b) => b.count - a.count || a.code.localeCompare(b.code)),
  };
  const snapshotPath = options.snapshotPath ?? path.join(root, "src/data/visitorStats.json");
  const temporaryPath = `${snapshotPath}.tmp-${process.pid}-${Date.now()}`;
  try {
    await writeFile(temporaryPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
    await rename(temporaryPath, snapshotPath);
  } catch (error) {
    await rm(temporaryPath, { force: true }).catch(() => {});
    throw error;
  }
  return { status: "updated", written: true, countries: countries.length, snapshot };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  collectVisitorStats().then(result => {
    console.log(result.status === "disabled"
      ? "Visitor tracking is disabled; no network requests or snapshot changes were made."
      : `Visitor snapshot updated from read-only counters (${result.countries} countries).`);
  }).catch(error => {
    console.error(`Visitor snapshot collection failed; existing snapshot preserved. ${error.message}`);
    process.exitCode = 1;
  });
}
