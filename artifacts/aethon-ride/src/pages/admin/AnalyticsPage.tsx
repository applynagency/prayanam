import { motion } from "framer-motion";
import { AdminSidebar } from "@/components/AdminSidebar";
import { useUIStore } from "@/store/uiStore";
import { mockAdminStats } from "@/mock-data";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const pieColors = ["#8B5CF6", "#F59E0B", "#3B82F6", "#EC4899"];
const pieData = Object.entries(mockAdminStats.ridesByType).map(([name, value]) => ({ name, value }));

export default function AdminAnalyticsPage() {
  const { sidebarCollapsed } = useUIStore();

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <main className="flex-1 overflow-auto transition-all duration-300" style={{ marginLeft: sidebarCollapsed ? 72 : 240 }}>
        <div className="p-6 max-w-7xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Analytics</h1>
            <p className="text-muted-foreground text-sm">Insights into rides, revenue, and demand patterns</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            {/* Revenue Line Chart */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h2 className="font-semibold mb-4">7-Day Revenue Trend</h2>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={mockAdminStats.revenueByDay}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: 12 }} formatter={(v: number) => [`₹${v.toLocaleString()}`, "Revenue"]} />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(250 84% 66%)" strokeWidth={2.5} dot={{ fill: "hsl(250 84% 66%)", r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Ride type distribution */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h2 className="font-semibold mb-4">Rides by Type</h2>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={3}>
                    {pieData.map((_, idx) => (
                      <Cell key={idx} fill={pieColors[idx % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: 12 }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Rides by hour */}
          <div className="bg-card border border-border rounded-2xl p-5 mb-4">
            <h2 className="font-semibold mb-4">Demand Heatmap — Rides by Hour</h2>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={mockAdminStats.ridesByHour.filter((_, i) => i % 2 === 0)} barSize={20}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="hour" tickFormatter={(h) => `${h}:00`} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: 12 }} labelFormatter={(h) => `${h}:00`} formatter={(v: number) => [v, "Rides"]} />
                <Bar dataKey="count" fill="hsl(142 72% 50%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}
