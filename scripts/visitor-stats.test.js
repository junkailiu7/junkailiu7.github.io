import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { loadVisitorStats, normalizeVisitorStats, readCounter, visitorStorageKeys } from "../src/utils/visitorStats.js";
import { collectVisitorStats } from "./collect-visitor-stats.mjs";

// All requests below use injected mocks. Snapshot-writing tests use temporary directories only.
const config = { enabled: true, productionHost: "example.org", namespace: "visitor-unit-tests", apiBase: "https://abacus.jasoncameron.dev" };
const location = { protocol: "https:", hostname: "example.org", port: "" };
const centers = { GB: { name: "United Kingdom", lat: 54, lon: -2 }, US: { name: "United States", lat: 39, lon: -98 } };
const snapshot = { total: 7, updatedAt: "2026-12-01T00:00:00.000Z", countries: [{ code: "GB", count: 3 }] };
const now = () => new Date("2026-12-02T12:00:00.000Z");
const response = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const createStorage = () => {
  const values = new Map();
  return { values, getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
};
const browserOptions = (fetch, storage = createStorage()) => ({ fetch, storage, location, now, cache: new Map(), locks: null });
const removeTestDirectory = async directory => {
  const target = path.resolve(directory);
  assert.equal(path.dirname(target), path.resolve(tmpdir()));
  assert.ok(path.basename(target).startsWith("homepage-visitor-test-"));
  await rm(target, { recursive: true, force: true });
};

test("disabled, local, file, HTTP, wrong host, and custom-port previews never request the network", async () => {
  const forbiddenFetch = async () => { assert.fail("A preview attempted a network request."); };
  const cases = [
    [{ ...config, enabled: false }, location, "disabled"],
    [config, { protocol: "file:", hostname: "", port: "" }, "local"],
    [config, { ...location, protocol: "http:" }, "local"],
    [config, { ...location, hostname: "preview.example.org" }, "local"],
    [config, { ...location, hostname: "example.org.attacker.test" }, "local"],
    [config, { ...location, port: "5173" }, "local"],
    [{ ...config, productionHost: "localhost" }, { ...location, hostname: "localhost" }, "local"],
    [{ ...config, productionHost: "127.0.0.1" }, { ...location, hostname: "127.0.0.1" }, "local"],
    [{ ...config, namespace: "" }, location, "local"],
  ];
  for (const [settings, currentLocation, status] of cases) {
    const result = await loadVisitorStats(settings, snapshot, centers, { ...browserOptions(forbiddenFetch), location: currentLocation });
    assert.equal(result.status, status);
    assert.equal(result.source, "snapshot");
    assert.equal(result.total, 7);
  }
});

test("StrictMode-style concurrent loads hit once and store only dates plus public aggregates", async () => {
  const calls = [];
  const storage = createStorage();
  const fetch = async url => {
    calls.push(url);
    if (url.endsWith("/hit/visitor-unit-tests/total")) return response({ value: 8 });
    if (url.includes("geojs.io")) return response({ country: "GB", ip: "198.51.100.8", name: "Ignored visitor payload" });
    if (url.endsWith("/hit/visitor-unit-tests/country-GB")) return response({ value: 4 });
    assert.fail(`Unexpected request: ${url}`);
  };
  const options = browserOptions(fetch, storage);
  const [first, second] = await Promise.all([
    loadVisitorStats(config, snapshot, centers, options),
    loadVisitorStats(config, snapshot, centers, options),
  ]);
  assert.equal(calls.length, 3);
  assert.deepEqual(first, second);
  assert.equal(first.total, 8);
  assert.deepEqual(first.countries, [{ code: "GB", name: "United Kingdom", lat: 54, lon: -2, count: 4 }]);
  const keys = visitorStorageKeys(config);
  assert.equal(storage.getItem(keys.total), "2026-12-02");
  assert.equal(storage.getItem(keys.country), "2026-12-02");
  assert.deepEqual(JSON.parse(storage.getItem(keys.aggregate)), {
    total: 8, updatedAt: now().toISOString(), countries: [{ code: "GB", count: 4 }],
  });
  assert.ok(!JSON.stringify(first).includes("198.51.100.8"));
  assert.ok(!JSON.stringify([...storage.values]).includes("198.51.100.8"));
  assert.equal(storage.values.size, 3);
});

test("same-day reload reads total without hits; next UTC day permits one new visit", async () => {
  const storage = createStorage();
  const keys = visitorStorageKeys(config);
  storage.setItem(keys.total, "2026-12-02");
  storage.setItem(keys.country, "2026-12-02");
  const calls = [];
  const fetch = async url => {
    calls.push(url);
    if (url.includes("/get/")) return response({ value: 8 });
    if (url.endsWith("/total")) return response({ value: 9 });
    if (url.includes("geojs.io")) return response({ country: "GB" });
    return response({ value: 5 });
  };
  await loadVisitorStats(config, snapshot, centers, browserOptions(fetch, storage));
  assert.equal(calls.length, 1);
  assert.ok(calls[0].includes("/get/"));
  await loadVisitorStats(config, snapshot, centers, { ...browserOptions(fetch, storage), now: () => new Date("2026-12-03T00:01:00Z") });
  assert.equal(calls.filter(url => url.includes("/hit/")).length, 2);
  assert.equal(storage.getItem(keys.total), "2026-12-03");
});

test("failed total hits preserve the snapshot, remain unmarked, and do not retry on rerender", async () => {
  let calls = 0;
  const storage = createStorage();
  const options = browserOptions(async () => { calls += 1; return response({ error: "Forbidden" }, 403); }, storage);
  const first = await loadVisitorStats(config, snapshot, centers, options);
  const second = await loadVisitorStats(config, snapshot, centers, options);
  assert.equal(first.status, "unavailable");
  assert.equal(first.total, 7);
  assert.deepEqual(first, second);
  assert.equal(calls, 1);
  assert.equal(storage.values.size, 0);
});

test("country failure never repeats an already successful total hit", async () => {
  const storage = createStorage();
  const keys = visitorStorageKeys(config);
  const initialCalls = [];
  const first = await loadVisitorStats(config, snapshot, centers, browserOptions(async url => {
    initialCalls.push(url);
    return url.includes("geojs.io") ? response({}, 503) : response({ value: 8 });
  }, storage));
  assert.equal(first.total, 8);
  assert.equal(first.countryStatus, "unavailable");
  assert.equal(storage.getItem(keys.total), "2026-12-02");
  assert.equal(storage.getItem(keys.country), null);
  const retryCalls = [];
  await loadVisitorStats(config, snapshot, centers, browserOptions(async url => {
    retryCalls.push(url);
    if (url.includes("geojs.io")) return response({ country: "GB" });
    return response({ value: url.includes("country-GB") ? 4 : 8 });
  }, storage));
  assert.ok(retryCalls[0].includes("/get/"));
  assert.equal(retryCalls.filter(url => url.includes("/hit/") && url.endsWith("/total")).length, 0);
  assert.equal(storage.getItem(keys.country), "2026-12-02");
});

test("unwritable storage is read-only; a missing counter does not erase recorded history", async () => {
  const calls = [];
  const storage = { getItem() { return null; }, setItem() { throw new Error("Blocked"); }, removeItem() {} };
  const result = await loadVisitorStats(config, snapshot, centers, browserOptions(async url => {
    calls.push(url);
    return response({ error: "Key not found" }, 404);
  }, storage));
  assert.equal(result.total, 7);
  assert.equal(calls.length, 1);
  assert.ok(calls[0].includes("/get/"));
  assert.equal(await readCounter(config, "missing", async () => response({}, 404)), 0);
});

test("normalization rejects invalid counts and derives all positions from static country centers", async () => {
  const normalized = normalizeVisitorStats({ total: -1, updatedAt: "invalid", countries: [
    { code: "gb", count: 3, lat: 1.234, lon: 5.678 }, { code: "GB", count: 2 },
    { code: "US", count: "4" }, { code: "US", count: 0 }, { code: "ZZ", count: 5 },
  ] }, centers);
  assert.deepEqual(normalized, { total: null, updatedAt: null, countries: [{ code: "GB", name: "United Kingdom", lat: 54, lon: -2, count: 3 }] });
  await assert.rejects(readCounter(config, "total", async () => response({ value: "8" })), /Invalid visitor counter value/);
  await assert.rejects(readCounter(config, "total", async () => response({ value: 8.5 })), /Invalid visitor counter value/);
});

test("disabled collector does not make requests or write snapshots", async () => {
  const result = await collectVisitorStats({ config: { enabled: false }, fetch: async () => { assert.fail("Disabled collector requested network."); } });
  assert.deepEqual(result, { status: "disabled", written: false });
});

test("collector uses get only, spaces requests, omits 404 countries, and atomically writes complete results", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "homepage-visitor-test-"));
  const snapshotPath = path.join(directory, "visitorStats.json");
  try {
    await writeFile(snapshotPath, JSON.stringify(snapshot));
    const calls = [];
    const delays = [];
    const result = await collectVisitorStats({ config, countryCenters: centers, snapshotPath, now,
      wait: async milliseconds => { delays.push(milliseconds); },
      fetch: async url => {
        calls.push(url);
        if (url.endsWith("country-US")) return response({}, 404);
        return response({ value: url.endsWith("total") ? 8 : 4 });
      },
    });
    assert.equal(result.written, true);
    assert.ok(calls.every(url => url.includes("/get/") && !url.includes("/hit/")));
    assert.deepEqual(delays, [1100, 1100]);
    assert.deepEqual(JSON.parse(await readFile(snapshotPath, "utf8")), { total: 8, updatedAt: now().toISOString(), countries: [{ code: "GB", count: 4 }] });
  } finally {
    await removeTestDirectory(directory);
  }
});

test("one failed country preserves its history without discarding successful country updates", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "homepage-visitor-test-"));
  const snapshotPath = path.join(directory, "visitorStats.json");
  const original = { total: 10, updatedAt: snapshot.updatedAt, countries: [{ code: "GB", count: 3 }, { code: "US", count: 5 }] };
  try {
    await writeFile(snapshotPath, JSON.stringify(original));
    const result = await collectVisitorStats({ config, countryCenters: centers, snapshotPath, now, wait: async () => {},
      fetch: async url => url.endsWith("country-US") ? response({}, 403) : response({ value: url.endsWith("total") ? 11 : 4 }),
    });
    assert.equal(result.status, "partial");
    assert.deepEqual(result.failures, ["US"]);
    assert.deepEqual(JSON.parse(await readFile(snapshotPath, "utf8")), {
      total: 11, updatedAt: now().toISOString(), countries: [{ code: "US", count: 5 }, { code: "GB", count: 4 }],
    });
  } finally {
    await removeTestDirectory(directory);
  }
});

test("same-day reload retains newly observed countries even with an empty bundled snapshot", async () => {
  const empty = { total: 0, updatedAt: null, countries: [] };
  const storage = createStorage();
  await loadVisitorStats(config, empty, centers, browserOptions(async url => {
    if (url.includes("geojs.io")) return response({ country: "GB", ip: "198.51.100.8" });
    return response({ value: url.endsWith("total") ? 8 : 4 });
  }, storage));
  const calls = [];
  const reloaded = await loadVisitorStats(config, empty, centers, browserOptions(async url => {
    calls.push(url);
    assert.ok(url.includes("/get/"));
    return response({ value: 9 });
  }, storage));
  assert.equal(calls.length, 1);
  assert.equal(reloaded.total, 9);
  assert.deepEqual(reloaded.countries.map(({ code, count }) => ({ code, count })), [{ code: "GB", count: 4 }]);
  assert.ok(!JSON.stringify([...storage.values]).includes("198.51.100.8"));
});

test("cached public aggregates survive a total outage; malformed cache falls back safely", async () => {
  const storage = createStorage();
  const keys = visitorStorageKeys(config);
  storage.setItem(keys.aggregate, JSON.stringify({ total: 12, updatedAt: now().toISOString(), countries: [{ code: "US", count: 6 }] }));
  const result = await loadVisitorStats(config, snapshot, centers, browserOptions(async () => response({}, 403), storage));
  assert.equal(result.status, "unavailable");
  assert.equal(result.total, 12);
  assert.deepEqual(result.countries.map(country => country.code), ["US", "GB"]);
  storage.setItem(keys.aggregate, "not json");
  const fallback = await loadVisitorStats(config, snapshot, centers, browserOptions(async () => response({}, 403), storage));
  assert.equal(fallback.total, 7);
  assert.deepEqual(fallback.countries.map(country => country.code), ["GB"]);
});

test("get retries honor rate-limit backoff while hit failures are never retried", async () => {
  const delays = [];
  let reads = 0;
  const count = await readCounter(config, "total", async () => {
    reads += 1;
    if (reads === 1) return { ...response({}, 429), headers: { get: () => "20000" } };
    if (reads === 2) return response({}, 503);
    return response({ value: 12 });
  }, { wait: async milliseconds => delays.push(milliseconds) });
  assert.equal(count, 12);
  assert.equal(reads, 3);
  assert.deepEqual(delays, [20000, 2000]);
  let hits = 0;
  const options = browserOptions(async () => { hits += 1; return response({}, 503); });
  await loadVisitorStats(config, snapshot, centers, options);
  await loadVisitorStats(config, snapshot, centers, options);
  assert.equal(hits, 1);
});

test("push restore merges published and repository history without reading any counters", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "homepage-visitor-test-"));
  const snapshotPath = path.join(directory, "visitorStats.json");
  try {
    await writeFile(snapshotPath, JSON.stringify(snapshot));
    const calls = [];
    const result = await collectVisitorStats({ config, countryCenters: centers, snapshotPath, restore: true, refresh: false,
      fetch: async url => {
        calls.push(url);
        assert.equal(url, "https://example.org/visitor-stats.json");
        return response({ total: 12, updatedAt: now().toISOString(), countries: [{ code: "GB", count: 2 }, { code: "US", count: 6 }] });
      },
    });
    assert.equal(calls.length, 1);
    assert.equal(result.restoreStatus, "restored");
    assert.deepEqual(result.snapshot, { total: 12, updatedAt: now().toISOString(), countries: [{ code: "US", count: 6 }, { code: "GB", count: 3 }] });
    const unavailable = await collectVisitorStats({ config, countryCenters: centers, snapshotPath, restore: true, refresh: false,
      fetch: async () => response({}, 404),
    });
    assert.equal(unavailable.restoreStatus, "unavailable");
    assert.deepEqual(unavailable.snapshot, result.snapshot);
  } finally {
    await removeTestDirectory(directory);
  }
});

test("complete service outage retains the last real snapshot and timestamp", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "homepage-visitor-test-"));
  const snapshotPath = path.join(directory, "visitorStats.json");
  try {
    await writeFile(snapshotPath, JSON.stringify(snapshot));
    const result = await collectVisitorStats({ config, countryCenters: centers, snapshotPath, retries: 0, wait: async () => {},
      fetch: async () => response({}, 503),
    });
    assert.equal(result.status, "partial");
    assert.deepEqual(result.snapshot, snapshot);
    assert.deepEqual(JSON.parse(await readFile(snapshotPath, "utf8")), snapshot);
  } finally {
    await removeTestDirectory(directory);
  }
});

test("scheduled collection prioritizes known countries and rotates discovery on successive days", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "homepage-visitor-test-"));
  const snapshotPath = path.join(directory, "visitorStats.json");
  const map = { ...centers, AU: { name: "Australia", lat: -25, lon: 134 }, CN: { name: "China", lat: 35, lon: 105 } };
  try {
    const orders = [];
    for (const day of ["2026-12-02", "2026-12-03"]) {
      await writeFile(snapshotPath, JSON.stringify({ ...snapshot, countries: [{ code: "US", count: 3 }] }));
      const order = [];
      await collectVisitorStats({ config, countryCenters: map, snapshotPath, now: () => `${day}T12:00:00Z`, wait: async () => {},
        fetch: async url => {
          const match = url.match(/country-([A-Z]{2})$/);
          if (match) order.push(match[1]);
          return response({ value: match ? 0 : 7 });
        },
      });
      assert.equal(order[0], "US");
      assert.deepEqual([...order].sort(), ["AU", "CN", "GB", "US"]);
      orders.push(order);
    }
    assert.notEqual(orders[0][1], orders[1][1]);
  } finally {
    await removeTestDirectory(directory);
  }
});
