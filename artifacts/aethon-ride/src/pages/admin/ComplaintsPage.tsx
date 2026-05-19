import { motion } from "framer-motion";
import { MessageSquare, AlertCircle } from "lucide-react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { useUIStore } from "@/store/uiStore";
import { mockComplaints } from "@/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const statusStyles: Record<string, string> = {
  open: "bg-red-500/10 text-red-400 border-red-500/30",
  in_progress: "bg-amber-500/10 text-amber-400 border-amber-500/30",
  resolved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
};

export default function AdminComplaintsPage() {
  const { sidebarCollapsed } = useUIStore();

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <main className="flex-1 overflow-auto transition-all duration-300" style={{ marginLeft: sidebarCollapsed ? 72 : 240 }}>
        <div className="p-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">Complaints</h1>
              <p className="text-muted-foreground text-sm">{mockComplaints.filter(c => c.status === "open").length} open complaints</p>
            </div>
            <div className="flex gap-2">
              {["All", "Open", "In Progress", "Resolved"].map((f) => (
                <button key={f} className="px-3 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-secondary transition-colors first:bg-primary first:text-primary-foreground first:border-primary">{f}</button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {mockComplaints.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                data-testid={`card-complaint-${c.id}`}
                className="bg-card border border-border rounded-2xl p-4 flex items-start gap-4"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${c.status === "open" ? "bg-red-500/10" : c.status === "in_progress" ? "bg-amber-500/10" : "bg-emerald-500/10"}`}>
                  <MessageSquare className={`w-4 h-4 ${c.status === "open" ? "text-red-400" : c.status === "in_progress" ? "text-amber-400" : "text-emerald-400"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">{c.type}</span>
                    <Badge className={`text-[10px] capitalize ${statusStyles[c.status]}`}>{c.status.replace("_", " ")}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">{c.description}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Ride #{c.rideId}</span>
                    <span>·</span>
                    <span>{new Date(c.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span>
                  </div>
                </div>
                {c.status !== "resolved" && (
                  <Button variant="outline" size="sm" className="text-xs rounded-lg h-8 flex-shrink-0">
                    {c.status === "open" ? "Investigate" : "Resolve"}
                  </Button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
