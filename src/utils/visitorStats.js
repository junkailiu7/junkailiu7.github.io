const dailyRequests = new Map();
const COUNTRY_ENDPOINT = "https://get.geojs.io/v1/ip/country.json";
const validCount = value => Number.isSafeInteger(value) && value >= 0;
const localHost = host => !host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")
  || host.includes(":") || /^\d+(?:\.\d+){3}$/.test(host);

export function isVisitorConfigurationReady(config) {
  if (config?.enabled !== true || typeof config.productionHost !== "string" || localHost(config.productionHost)) return false;
  if (!/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/.test(config.productionHost) || !config.productionHost.includes(".")) return false;
  if (!/^[A-Za-z0-9_.-]{3,64}$/.test(config.namespace || "")) return false;
  try {
    const api = new URL(config.apiBase);
    return api.protocol === "https:" && !api.username && !api.password && !api.search && !api.hash && api.pathname === "/";
  } catch {
    return false;
  }
}

export function isProductionVisitorLocation(config, location) {
  return isVisitorConfigurationReady(config) && location?.protocol === "https:"
    && location.hostname === config.productionHost && !location.port && !localHost(location.hostname);
}

export function normalizeVisitorStats(snapshot, countryCenters = {}) {
  const countries = new Map();
  for (const item of Array.isArray(snapshot?.countries) ? snapshot.countries : []) {
    const code = typeof item?.code === "string" ? item.code.toUpperCase() : "";
    const center = countryCenters[code];
    if (!/^[A-Z]{2}$/.test(code) || !center || !validCount(item.count) || item.count === 0) continue;
    if (!Number.isFinite(center.lat) || Math.abs(center.lat) > 90 || !Number.isFinite(center.lon) || Math.abs(center.lon) > 180) continue;
    const previous = countries.get(code);
    if (!previous || item.count > previous.count) {
      countries.set(code, { code, name: center.name || code, lat: center.lat, lon: center.lon, count: item.count });
    }
  }
  const parsedDate = typeof snapshot?.updatedAt === "string" ? Date.parse(snapshot.updatedAt) : NaN;
  return {
    total: validCount(snapshot?.total) ? snapshot.total : null,
    countries: [...countries.values()].sort((a, b) => b.count - a.count || a.code.localeCompare(b.code)),
    updatedAt: Number.isFinite(parsedDate) ? new Date(parsedDate).toISOString() : null,
  };
}

export function visitorStorageKeys(config) {
  const prefix = `homepage-visitors:v1:${new URL(config.apiBase).origin}:${config.namespace}:${config.productionHost}`;
  return { total: `${prefix}:total`, country: `${prefix}:country`, probe: `${prefix}:storage-check` };
}

export function counterUrl(config, action, key) {
  if (!["get", "hit"].includes(action) || !/^[A-Za-z0-9_.-]{3,64}$/.test(key)) throw new Error("Invalid counter request.");
  return `${new URL(config.apiBase).origin}/${action}/${encodeURIComponent(config.namespace)}/${encodeURIComponent(key)}`;
}

async function requestJson(url, fetchImpl, allowMissing = false) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetchImpl(url, {
      cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", signal: controller.signal,
    });
    if (allowMissing && response.status === 404) return { value: 0 };
    if (!response.ok) throw new Error(`Visitor service returned ${response.status}.`);
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

export async function readCounter(config, key, fetchImpl = globalThis.fetch) {
  const body = await requestJson(counterUrl(config, "get", key), fetchImpl, true);
  if (!validCount(body?.value)) throw new Error("Invalid visitor counter value.");
  return body.value;
}

async function hitCounter(config, key, fetchImpl) {
  const body = await requestJson(counterUrl(config, "hit", key), fetchImpl);
  if (!validCount(body?.value)) throw new Error("Invalid visitor counter value.");
  return body.value;
}

function writableStorage(storage, keys) {
  if (!storage) return false;
  try {
    storage.setItem(keys.probe, "1");
    const writable = storage.getItem(keys.probe) === "1";
    storage.removeItem(keys.probe);
    return writable;
  } catch {
    return false;
  }
}

function readMarker(storage, key) {
  try { return storage?.getItem(key); } catch { return null; }
}

function markSuccess(storage, key, day) {
  try { storage?.setItem(key, day); } catch { /* The in-memory promise still prevents repeated hits in this document. */ }
}

/** Disabled and preview sites return the supplied snapshot without any network requests. */
export async function loadVisitorStats(config, snapshot, countryCenters, options = {}) {
  const normalized = normalizeVisitorStats(snapshot, countryCenters);
  const fallback = { ...normalized, source: "snapshot", countrySnapshotUpdatedAt: normalized.updatedAt };
  if (config?.enabled !== true) return { ...fallback, status: "disabled" };
  const location = options.location ?? globalThis.location;
  if (!isProductionVisitorLocation(config, location)) return { ...fallback, status: "local" };

  const fetchImpl = options.fetch ?? globalThis.fetch;
  if (typeof fetchImpl !== "function") return { ...fallback, status: "unavailable" };
  const now = options.now ? new Date(options.now()) : new Date();
  const day = now.toISOString().slice(0, 10); // UTC day, independent of the visitor's local timezone.
  const keys = visitorStorageKeys(config);
  const cache = options.cache ?? dailyRequests;
  const requestKey = `${keys.total}:${day}`;
  if (cache.has(requestKey)) return cache.get(requestKey);

  let storage;
  try { storage = Object.hasOwn(options, "storage") ? options.storage : globalThis.localStorage; } catch { storage = null; }
  const execute = async () => {
    const canPersist = writableStorage(storage, keys);
    let total;
    try {
      if (canPersist && readMarker(storage, keys.total) !== day) {
        total = await hitCounter(config, "total", fetchImpl);
        markSuccess(storage, keys.total, day);
      } else {
        total = await readCounter(config, "total", fetchImpl);
      }
    } catch {
      return { ...fallback, status: "unavailable" };
    }

    const result = { ...fallback, total, source: "live", status: "ready", updatedAt: now.toISOString() };
    if (!canPersist || readMarker(storage, keys.country) === day) return result;
    try {
      // GeoJS also returns IP-related fields. Only the country code is read or retained.
      const { country } = await requestJson(COUNTRY_ENDPOINT, fetchImpl);
      const code = typeof country === "string" ? country.toUpperCase() : "";
      if (!/^[A-Z]{2}$/.test(code) || !countryCenters?.[code]) return result;
      const count = await hitCounter(config, `country-${code}`, fetchImpl);
      markSuccess(storage, keys.country, day);
      result.countries = normalizeVisitorStats({
        total,
        countries: [...normalized.countries.filter(item => item.code !== code), { code, count }],
        updatedAt: result.updatedAt,
      }, countryCenters).countries;
      result.currentCountryUpdatedAt = result.updatedAt;
    } catch {
      // A country lookup/counter failure must not re-increment a successful total.
      result.countryStatus = "unavailable";
    }
    return result;
  };

  const locks = options.locks ?? globalThis.navigator?.locks;
  // Retain resolved failures too: React StrictMode or rerenders must never retry a hit in this document.
  const pending = Promise.resolve().then(() => locks?.request ? locks.request(requestKey, execute) : execute())
    .catch(() => ({ ...fallback, status: "unavailable" }));
  cache.set(requestKey, pending);
  return pending;
}
