import http from "./http.js";

function mockDashboard() {
  return {
    totalPatients: 12,
    appointmentsToday: 4,
    revenueThisMonth: 8420,
    totalDoctors: 6,
    appointmentTrend: [
      { day: "Mon", count: 6 },
      { day: "Tue", count: 8 },
      { day: "Wed", count: 5 },
      { day: "Thu", count: 9 },
      { day: "Fri", count: 7 },
      { day: "Sat", count: 3 },
      { day: "Sun", count: 2 },
    ],
  };
}

/** Dashboard summary for admin charts and KPI cards. */
export async function getSummary() {
  try {
    const res = await http.get("/clinic/dashboard", { timeout: 12000 });
    return { data: res.data, offline: false };
  } catch (err) {
    // Auth problems should not be treated as "offline/demo mode".
    if (err?.response?.status === 401 || err?.response?.status === 403) {
      throw err;
    }
    console.error("[dashboardService] getSummary failed, using mock data:", err?.message || err);
    if (!err?.response) {
      console.warn("[dashboardService] Server unreachable — showing demo KPIs.");
    }
    return { data: mockDashboard(), offline: true };
  }
}
