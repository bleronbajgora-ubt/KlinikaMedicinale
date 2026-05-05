import http from "./http.js";

/**
 * GET a paged list from the API. On success, saves items to localStorage (offline cache).
 * On failure, returns last cached data from readLocal() and offline: true.
 */
export async function fetchListAndCache(path, params, readLocal, writeLocal, pickItems = (data) => data.items || []) {
  try {
    const res = await http.get(path, { params, timeout: 12000 });
    const items = pickItems(res.data);
    writeLocal(items);
    return { items, offline: false };
  } catch (err) {
    console.error(`[syncFetch] ${path} failed:`, err?.response?.status, err?.message || err);
    if (!err?.response) {
      console.warn("[syncFetch] Server unreachable — showing data from this browser (localStorage).");
    }
    return { items: readLocal(), offline: true };
  }
}
