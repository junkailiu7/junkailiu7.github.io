import { readFile, writeFile, rename, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isVisitorConfigurationReady, mergeVisitorSnapshots, readCounter } from "../src/utils/visitorStats.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const readJson = async file => JSON.parse(await readFile(file, "utf8"));
const pause = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

async function writeSnapshot(snapshotPath, snapshot) {
  const temporaryPath = `${snapshotPath}.tmp-${process.pid}-${Date.now()}`;
  try {
    await writeFile(temporaryPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
    await rename(temporaryPath, snapshotPath);
  } catch (error) {
    await rm(temporaryPath, { force: true }).catch(() => {});
    throw error;
  }
}

/** Only GETs: restore published history, then merge successful reads without erasing failures. */
export async function collectVisitorStats(options = {}) {
  const config = options.config ?? await readJson(path.join(root, "config/visitors.json"));
  if (config.enabled !== true) return { status: "disabled", written: false };
  if (!isVisitorConfigurationReady(config)) throw new Error("Configure productionHost, namespace, and an HTTPS apiBase before collecting visitors.");

  const centers = options.countryCenters ?? await readJson(path.join(root, "src/data/countryCenters.json"));
  const codes = Object.keys(centers).filter(code => /^[A-Z]{2}$/.test(code)).sort();
  if (!codes.length) throw new Error("No country centers available; the snapshot was preserved.");
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const wait = options.wait ?? pause;
  const snapshotPath = options.snapshotPath ?? path.join(root, "src/data/visitorStats.json");
  const previous = await readJson(snapshotPath);
  let snapshot = mergeVisitorSnapshots([previous], centers);
  let restoreStatus = "skipped";
  if (options.restore) {
    try {
      const response = await fetchImpl(`https://${config.productionHost}/visitor-stats.json`, {
        cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error(`Snapshot returned ${response.status}.`);
      const published = await response.json();
      if (!Number.isSafeInteger(published?.total) || published.total < 0 || !Array.isArray(published.countries)
        || (published.updatedAt !== null && !Number.isFinite(Date.parse(published.updatedAt)))) throw new Error("Invalid published snapshot.");
      snapshot = mergeVisitorSnapshots([snapshot, published], centers);
      restoreStatus = "restored";
    } catch {
      restoreStatus = "unavailable"; // Initial publication or outage: keep the repository's real snapshot.
    }
  }
  await writeSnapshot(snapshotPath, snapshot);
  if (options.refresh === false) return { status: "restored", written: true, countries: snapshot.countries.length, restoreStatus, snapshot };

  // Refresh known activity first; rotate discovery so a time limit cannot starve the same countries.
  const known = new Set(snapshot.countries.map(country => country.code));
  const unknown = codes.filter(code => !known.has(code));
  const today = options.now ? new Date(options.now()) : new Date();
  const offset = unknown.length ? (Math.floor(today.getTime() / 86400000) * 61) % unknown.length : 0;
  const orderedCodes = [...codes.filter(code => known.has(code)), ...unknown.slice(offset), ...unknown.slice(0, offset)];
  const failures = [];
  const readOptions = { wait, retries: options.retries ?? 2 };
  let total = null;
  let successfulReads = 0;
  try {
    total = await readCounter(config, "total", fetchImpl, readOptions);
    successfulReads += 1;
  } catch { failures.push("total"); }
  const countries = [];
  let consecutiveFailures = 0;
  let remaining = 0;
  let processed = 0;
  const started = Date.now();
  for (const code of orderedCodes) {
    if (consecutiveFailures >= 3 || Date.now() - started > (options.maxDurationMs ?? 540000)) {
      remaining = codes.length - processed;
      break;
    }
    await wait(1100); // Leave ample margin for shared-IP rate limiting; 429 waits are handled by readCounter.
    processed += 1;
    try {
      const count = await readCounter(config, `country-${code}`, fetchImpl, readOptions);
      successfulReads += 1;
      consecutiveFailures = 0;
      if (count > 0) countries.push({ code, count });
    } catch (error) {
      failures.push(code);
      // A key-specific permanent error must not block other countries.
      consecutiveFailures = error.status === 429 || error.status >= 500 || !error.status ? consecutiveFailures + 1 : 0;
    }
  }
  snapshot = mergeVisitorSnapshots([snapshot, {
    total,
    updatedAt: successfulReads ? (options.now ? new Date(options.now()) : new Date()).toISOString() : null,
    countries,
  }], centers);
  await writeSnapshot(snapshotPath, snapshot);
  return { status: failures.length || remaining ? "partial" : "updated", written: true, countries: snapshot.countries.length, restoreStatus, failures, remaining, snapshot };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  collectVisitorStats({ restore: true, refresh: !process.argv.includes("--restore-only") }).then(result => {
    console.log(result.status === "disabled"
      ? "Visitor tracking is disabled; no network requests or snapshot changes were made."
      : `Visitor snapshot ${result.status}: ${result.countries} countries; restore ${result.restoreStatus}; ${result.failures?.length ?? 0} failed reads, ${result.remaining ?? 0} deferred.`);
  }).catch(error => {
    console.error(`Visitor snapshot collection failed; existing snapshot preserved. ${error.message}`);
    process.exitCode = 1;
  });
}
