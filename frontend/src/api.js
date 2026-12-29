const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(path, options = {}) {
  // Only retry reads, so a POST is never sent twice.
  const retries = options.method ? 0 : 3;

  for (let attempt = 0; ; attempt++) {
    let res;
    try {
      res = await fetch(`${BASE_URL}${path}`, {
        headers: { "Content-Type": "application/json" },
        ...options,
      });
    } catch (err) {
      if (attempt >= retries) throw err;
    }

    if (res?.ok) return res.status === 204 ? null : res.json();

    if (res && (res.status < 500 || attempt >= retries)) {
      const body = await res.text().catch(() => "");
      throw new Error(`${res.status} ${res.statusText}: ${body}`);
    }

    await sleep(2000 * 2 ** attempt); // 2s, 4s, 8s
  }
}

export const api = {
  listDistricts: () => request("/api/districts"),
  createDistrict: (data) =>
    request("/api/districts", { method: "POST", body: JSON.stringify(data) }),

  listHouseholds: (districtId) =>
    request(`/api/districts/${districtId}/households`),
  createHousehold: (districtId, data) =>
    request(`/api/districts/${districtId}/households`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateHousehold: (id, data) =>
    request(`/api/households/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  deleteHousehold: (id) =>
    request(`/api/households/${id}`, { method: "DELETE" }),

  getActiveAlert: (districtId) =>
    request(`/api/districts/${districtId}/alerts/active`),
  listAlerts: (districtId) => request(`/api/districts/${districtId}/alerts`),
  simulateAlert: (districtId) =>
    request(`/api/districts/${districtId}/alerts/simulate`, { method: "POST" }),

  generateChecklist: (alertId) =>
    request(`/api/alerts/${alertId}/checklist/generate`, { method: "POST" }),
  getChecklist: (alertId) => request(`/api/alerts/${alertId}/checklist`),
  updateChecklistItem: (itemId, status) =>
    request(`/api/checklist-items/${itemId}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  getProgress: (alertId) => request(`/api/alerts/${alertId}/checklist/progress`),
};
