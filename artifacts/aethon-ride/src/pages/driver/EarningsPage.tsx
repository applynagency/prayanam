import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, TrendingUp, Calendar } from "lucide-react";
import { DriverBottomNav } from "@/components/DriverBottomNav";
import { mockDriver } from "@/mock-data";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from "recharts";

const weekData = [
  { day: "Mon", amount: 1240 },
  { day: "Tue", amount: 980 },
  { day: "Wed", amount: 1550 },
  { day: "Thu", amount: 1120 },
  { day: "Fri", amount: 1780 },
  { day: "Sat", amount: 2100 },
  { day: "Sun", amount: 1680 },
];

export default function DriverEarningsPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-[430px] mx-auto">
        <div className="px-4 pt-12 pb-4 flex items-center gap-3">
          <button data-testid="button-back" onClick={() => setLocation("/driver/dashboard")} className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Earnings</h1>
        </div>

        {/* Stats */}
        <div className="px-4 mb-5 grid grid-cols-2 gap-3">
          {[
            { label: "Today", value: `₹${mockDriver.earnings.today.toLocaleString()}`, color: "from-emerald-600 to-teal-700" },
            { label: "This Week", value: `₹${mockDriver.earnings.week.toLocaleString()}`, color: "from-blue-600 to-indigo-700" },
            { label: "This Month", value: `₹${mockDriver.earnings.month.toLocaleString()}`, color: "from-violet-600 to-purple-700" },
            { label: "Total Trips", value: mockDriver.earnings.totalTrips.toString(), color: "from-amber-500 to-orange-600" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              data-testid={`card-stat-${stat.label.toLowerCase().replace(/\s/g, '-')}`}
              className={`bg-gradient-to-br ${stat.color} rounded-2xl p-4 text-white`}
            >
              <div className="text-white/70 text-xs mb-1">{stat.label}</div>
              <div className="font-bold text-xl">{stat.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Chart */}
        <div className="px-4 mb-5">
          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-semibold">Weekly Earnings</span>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={weekData} barSize={24}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} width={45} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: 12 }}
                  formatter={(v: number) => [`₹${v}`, "Earnings"]}
                />
                <Bar dataKey="amount" fill="hsl(142 72% 50%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent payouts */}
        <div className="px-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Recent Payouts</h2>
          {[
            { date: "May 18", amount: 1240, trips: 8 },
            { date: "May 17", amount: 980, trips: 6 },
            { date: "May 16", amount: 1550, trips: 10 },
          ].map((p, i) => (
            <div key={i} data-testid={`row-payout-${i}`} className="flex items-center gap-3 bg-card border border-border rounded-xl p-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                <Calendar className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium">{p.date}</div>
                <div className="text-xs text-muted-foreground">{p.trips} trips</div>
              </div>
              <div className="font-bold text-emerald-400">₹{p.amount}</div>
            </div>
          ))}
        </div>
      </div>
      <DriverBottomNav />
    </div>
  );
}
