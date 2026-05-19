import { motion } from "framer-motion";
import { Users, Bike, TrendingUp, Activity, ArrowUpRight } from "lucide-react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { useUIStore } from "@/store/uiStore";
import { mockAdminStats, mockDriversTable, mockRidersTable } from "@/mock-data";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { Badge } from "@/components/ui/badge";

const kpiCards = [
  { label: "Total Rides", value: mockAdminStats.totalRides.toLocaleString(), icon: Activity, change: "+12.3%", color: "from-violet-600 to-purple-700", iconBg: "bg-violet-500/20" },
  { label: "Revenue", value: `₹${(mockAdminStats.totalRevenue / 100000).toFixed(1)}L`, icon: TrendingUp, change: "+8.7%", color: "from-emerald-600 to-teal-700", iconBg: "bg-emerald-500/20" },
  { label: "Active Drivers", value: mockAdminStats.activeDrivers.toLocaleString(), icon: Bike, change: "+5.2%", color: "from-blue-600 to-indigo-700", iconBg: "bg-blue-500/20" },
  { label: "Online Users", value: mockAdminStats.onlineUsers.toLocaleString(), icon: Users, change: "+18.4%", color: "from-amber-500 to-orange-600", iconBg: "bg-amber-500/20" },
];

const pieColors = ["#8B5CF6", "#F59E0B", "#3B82F6", "#EC4899"];
const pieData = Object.entries(mockAdminStats.ridesByType).map(([name, value]) => ({ name, value }));

export default function AdminDashboardPage() {
  const { sidebarCollapsed } = useUIStore();

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <main
        className="flex-1 overflow-auto transition-all duration-300"
        style={{ marginLeft: sidebarCollapsed ? 72 : 240 }}
      >
        <div className="p-6 max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground text-sm mt-1">Welcome back, Admin. Here's what's happening today.</p>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {kpiCards.map((card, i) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  data-testid={`card-kpi-${card.label.toLowerCase().replace(/\s+/g, '-')}`}
                  className={`bg-gradient-to-br ${card.color} rounded-2xl p-4 text-white shadow-lg`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex items-center gap-1 text-xs text-white/70">
                      <ArrowUpRight className="w-3 h-3" />
                      {card.change}
                    </div>
                  </div>
                  <div className="text-2xl font-bold mb-0.5">{card.value}</div>
                  <div className="text-white/70 text-xs">{card.label}</div>
                </motion.div>
              );
            })}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            {/* Revenue Chart */}
            <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold">Revenue Overview</h2>
                <span className="text-xs text-muted-foreground">Last 7 days</span>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={mockAdminStats.revenueByDay}>
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(250 84% 66%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(250 84% 66%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: 12 }}
                    formatter={(v: number) => [`₹${v.toLocaleString()}`, "Revenue"]}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(250 84% 66%)" strokeWidth={2} fill="url(#revenueGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Pie Chart */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h2 className="font-semibold mb-4">Rides by Type</h2>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={3}>
                    {pieData.map((_, idx) => (
                      <Cell key={idx} fill={pieColors[idx % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: 12 }}
                  />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Recent Drivers */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h2 className="font-semibold mb-4">Recent Drivers</h2>
              <div className="space-y-2">
                {mockDriversTable.slice(0, 4).map((d) => (
                  <div key={d.id} data-testid={`row-recent-driver-${d.id}`} className="flex items-center gap-3 py-2">
                    <div className="w-8 h-8 rounded-xl bg-secondary flex items-center justify-center font-bold text-xs flex-shrink-0">{d.name[0]}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{d.name}</div>
                      <div className="text-xs text-muted-foreground">{d.vehicleModel}</div>
                    </div>
                    <Badge className={`text-[10px] ${d.isOnline ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-muted text-muted-foreground border-border"}`}>
                      {d.isOnline ? "Online" : "Offline"}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Riders */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <h2 className="font-semibold mb-4">Recent Riders</h2>
              <div className="space-y-2">
                {mockRidersTable.slice(0, 4).map((r) => (
                  <div key={r.id} data-testid={`row-recent-rider-${r.id}`} className="flex items-center gap-3 py-2">
                    <div className="w-8 h-8 rounded-xl bg-secondary flex items-center justify-center font-bold text-xs flex-shrink-0">{r.name[0]}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{r.name}</div>
                      <div className="text-xs text-muted-foreground">{r.totalRides} rides</div>
                    </div>
                    <span className="text-xs text-primary font-medium">₹{r.walletBalance}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
