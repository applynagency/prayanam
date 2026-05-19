import { motion } from "framer-motion";
import { CreditCard, TrendingUp, ArrowUpRight } from "lucide-react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { useUIStore } from "@/store/uiStore";
import { mockAdminStats } from "@/mock-data";
import { Badge } from "@/components/ui/badge";

const payments = [
  { id: "p1", rider: "Arjun Mehta", driver: "Ravi Kumar", amount: 145, method: "UPI", status: "success", date: "May 19, 8:35 AM" },
  { id: "p2", rider: "Priya Sharma", driver: "Suresh Singh", amount: 95, method: "Cash", status: "success", date: "May 19, 7:20 AM" },
  { id: "p3", rider: "Rohan Gupta", driver: "Amit Sharma", amount: 320, method: "Wallet", status: "success", date: "May 18, 6:10 PM" },
  { id: "p4", rider: "Sneha Patel", driver: "Deepak Yadav", amount: 55, method: "UPI", status: "failed", date: "May 18, 2:45 PM" },
  { id: "p5", rider: "Vikram Singh", driver: "Pradeep Gupta", amount: 70, method: "Cash", status: "success", date: "May 18, 11:30 AM" },
  { id: "p6", rider: "Kavya Nair", driver: "Mohit Jain", amount: 195, method: "Wallet", status: "pending", date: "May 17, 9:15 PM" },
  { id: "p7", rider: "Aditya Joshi", driver: "Rajesh Verma", amount: 110, method: "UPI", status: "success", date: "May 17, 4:00 PM" },
  { id: "p8", rider: "Meena Rao", driver: "Sanjay Patel", amount: 85, method: "Cash", status: "success", date: "May 17, 1:20 PM" },
];

const statusStyles: Record<string, string> = {
  success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  failed: "bg-red-500/10 text-red-400 border-red-500/30",
  pending: "bg-amber-500/10 text-amber-400 border-amber-500/30",
};

export default function AdminPaymentsPage() {
  const { sidebarCollapsed } = useUIStore();
  const totalRevenue = payments.filter(p => p.status === "success").reduce((a, b) => a + b.amount, 0);

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <main className="flex-1 overflow-auto transition-all duration-300" style={{ marginLeft: sidebarCollapsed ? 72 : 240 }}>
        <div className="p-6 max-w-7xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Payments</h1>
            <p className="text-muted-foreground text-sm">Track all transactions and revenue</p>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {[
              { label: "Total Revenue", value: `₹${(mockAdminStats.totalRevenue / 100000).toFixed(1)}L`, icon: TrendingUp, color: "from-violet-600 to-purple-700" },
              { label: "This Week", value: "₹1.78L", icon: CreditCard, color: "from-emerald-600 to-teal-700" },
              { label: "Avg per Ride", value: "₹141", icon: ArrowUpRight, color: "from-blue-600 to-indigo-700" },
            ].map((card, i) => {
              const Icon = card.icon;
              return (
                <div key={i} data-testid={`card-payment-stat-${i}`} className={`bg-gradient-to-br ${card.color} rounded-2xl p-4 text-white`}>
                  <Icon className="w-5 h-5 text-white/70 mb-2" />
                  <div className="text-2xl font-bold">{card.value}</div>
                  <div className="text-white/70 text-xs">{card.label}</div>
                </div>
              );
            })}
          </div>

          {/* Table */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["Rider", "Driver", "Amount", "Method", "Status", "Date"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payments.map((p, i) => (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    data-testid={`row-payment-${p.id}`}
                    className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium">{p.rider}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.driver}</td>
                    <td className="px-4 py-3 font-bold">₹{p.amount}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.method}</td>
                    <td className="px-4 py-3">
                      <Badge className={`text-[10px] capitalize ${statusStyles[p.status]}`}>{p.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{p.date}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
