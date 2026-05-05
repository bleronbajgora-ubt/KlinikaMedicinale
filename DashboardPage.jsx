import { useEffect, useState, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import * as dashboardService from "../services/dashboardService";
import Card from "../components/ui/Card";
import OfflineBanner from "../components/ui/OfflineBanner";
import { Users, CalendarDays, DollarSign, User } from "lucide-react";
import Spinner from "../components/ui/Spinner";
import Table from "../components/ui/Table";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await dashboardService.getSummary();
      setData(result.data);
      setOffline(result.offline);
    } catch (err) {
      // Likely auth-related; http layer will redirect to /login.
      setData(null);
      setOffline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading || !data) {
    return (
      <div className="flex min-h-[400px] items-center justify-center rounded-2xl border border-slate-800/50 bg-slate-900/50">
        <Spinner className="h-8 w-8 text-indigo-400" />
        <span className="ml-2 text-slate-400">Loading dashboard…</span>
      </div>
    );
  }

  const stats = [
    { title: "Total patients", value: data.totalPatients ?? 0, icon: Users, change: 0 },
    { title: "Appointments today", value: data.appointmentsToday ?? 0, icon: CalendarDays, change: 0 },
    {
      title: "Revenue (month)",
      value: `€${(data.revenueThisMonth ?? 0).toLocaleString()}`,
      icon: DollarSign,
      change: 0,
    },
    { title: "Doctors", value: data.totalDoctors ?? 0, icon: User, change: 0 },
  ];

  const recentActivity = [
    { id: 1, action: "Patient registered", user: "System", time: "Recently", type: "patient" },
    { id: 2, action: "Appointment", user: "System", time: "Recently", type: "appointment" },
    { id: 3, action: "Report", user: "System", time: "Recently", type: "report" },
  ];

  return (
    <div className="space-y-8">
      {offline && (
        <OfflineBanner onRetry={load}>
          Demo KPIs and chart. Requires a logged-in <strong>Admin</strong> and a running API for live data.
        </OfflineBanner>
      )}

      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">Dashboard overview</h1>
        <p className="mt-2 text-slate-400">What is happening in your clinic.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, value, icon: Icon, change }, idx) => (
          <Card
            key={title}
            title={title}
            value={value}
            icon={Icon}
            change={change}
            className={idx < 3 ? "lg:col-span-1" : ""}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-slate-800/50 bg-slate-900/50 p-6 shadow-xl backdrop-blur-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-200">Appointments trend</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.appointmentTrend || []}>
                  <XAxis dataKey="day" stroke="#a1a1aa" fontSize={12} />
                  <YAxis stroke="#a1a1aa" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" fill="url(#gradient)" radius={[4, 4, 0, 0]} />
                  <defs>
                    <linearGradient id="gradient" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold text-slate-200">Recent activity</h3>
          <Table
            data={recentActivity}
            columns={[
              { key: "action", label: "Action" },
              { key: "user", label: "User" },
              { key: "time", label: "Time" },
            ]}
            emptyMessage="No recent activity."
            className="h-96"
          />
        </div>
      </div>
    </div>
  );
}
