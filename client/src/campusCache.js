import api from "./api";

let overviewCache = null;
let overviewPending = null;
let meCache = null;
let mePending = null;

export async function getCampusOverview({ force = false } = {}) {
  if (!force && overviewCache) return overviewCache;
  if (!force && overviewPending) return overviewPending;

  overviewPending = api.get("/campus/overview")
    .then((response) => {
      overviewCache = response;
      return response;
    })
    .finally(() => {
      overviewPending = null;
    });

  return overviewPending;
}

export function clearCampusOverview() {
  overviewCache = null;
}

export async function getCurrentUser({ force = false } = {}) {
  if (!force && meCache) return meCache;
  if (!force && mePending) return mePending;

  mePending = api.get("/auth/me")
    .then((response) => {
      meCache = response;
      return response;
    })
    .finally(() => {
      mePending = null;
    });

  return mePending;
}

export function clearCurrentUser() {
  meCache = null;
}
