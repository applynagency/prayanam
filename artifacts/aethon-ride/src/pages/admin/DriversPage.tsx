import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Star, Filter } from "lucide-react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { useUIStore } from "@/store/uiStore";
import { mockDriversTable } from "@/mock-data";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function AdminDriversPage() {
  const { sidebarCollapsed } = useUIStore();
  const [search, setSearch] = useState("");
  const filtered = mockDriversTable.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.vehicleNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <main className="flex-1 overflow-auto transition-all duration-300" style={{ marginLeft: sidebarCollapsed ? 72 : 240 }}>
        <div className="p-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">Drivers</h1>
              <p className="text-muted-foreground text-sm">{filtered.length} drivers registered</p>
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  data-testid="input-search-drivers"
                  placeholder="Search drivers..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 w-56 h-9 rounded-xl text-sm"
                />
              </div>
              <button className="flex items-center gap-2 h-9 px-3 rounded-xl border border-border bg-card text-sm">
                <Filter className="w-3.5 h-3.5" /> Filter
              </button>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Driver</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Vehicle</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Rating</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">KYC</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Earnings</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((driver, i) => (
                  <motion.tr
                    key={driver.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    data-testid={`row-driver-${driver.id}`}
                    className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center font-bold text-xs flex-shrink-0">{driver.name[0]}</div>
                        <div>
                          <div className="font-medium text-sm">{driver.name}</div>
                          <div className="text-xs text-muted-foreground">{driver.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-sm">{driver.vehicleModel}</div>
                      <div className="text-xs text-muted-foreground font-mono">{driver.vehicleNumber}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        <span className="text-sm">{driver.rating}</span>
                        <span className="text-xs text-muted-foreground">({driver.totalRides})</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`text-[10px] ${driver.isOnline ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-secondary text-muted-foreground border-border"}`}>
                        {driver.isOnline ? "Online" : "Offline"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`text-[10px] capitalize ${
                        driver.kycStatus === "verified" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" :
                        driver.kycStatus === "pending" ? "bg-amber-500/10 text-amber-400 border-amber-500/30" :
                        "bg-red-500/10 text-red-400 border-red-500/30"
                      }`}>
                        {driver.kycStatus}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-medium text-emerald-400">₹{driver.earnings}</span>
                    </td>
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
