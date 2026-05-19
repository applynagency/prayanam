import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Star, CheckCircle2, Clock, LogOut, ChevronRight, Bike, FileText } from "lucide-react";
import { DriverBottomNav } from "@/components/DriverBottomNav";
import { useAuthStore } from "@/store/authStore";
import { mockDriver } from "@/mock-data";
import { Badge } from "@/components/ui/badge";

export default function DriverProfilePage() {
  const [, setLocation] = useLocation();
  const { logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-[430px] mx-auto">
        <div className="px-4 pt-12 pb-4 flex items-center gap-3">
          <button data-testid="button-back" onClick={() => setLocation("/driver/dashboard")} className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Profile & KYC</h1>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-4 mb-5 bg-card border border-border rounded-3xl p-5" data-testid="card-driver-profile">
          <div className="flex items-center gap-4 mb-4">
            <img src={mockDriver.avatar} alt={mockDriver.name} className="w-16 h-16 rounded-2xl border border-border" data-testid="img-driver-profile-avatar" />
            <div className="flex-1">
              <h2 className="text-lg font-bold">{mockDriver.name}</h2>
              <p className="text-muted-foreground text-sm">{mockDriver.phone}</p>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span className="text-sm font-medium">{mockDriver.rating}</span>
                </div>
                <Badge className={`text-[10px] ${mockDriver.kycStatus === "verified" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-amber-500/10 text-amber-400 border-amber-500/30"}`}>
                  KYC {mockDriver.kycStatus}
                </Badge>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-border">
            {[
              { label: "Total Rides", value: mockDriver.totalRides },
              { label: "Rating", value: mockDriver.rating },
              { label: "Vehicle", value: "Bike" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-bold text-base">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Vehicle info */}
        <div className="mx-4 mb-4 bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <Bike className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-sm font-semibold">{mockDriver.vehicleModel}</div>
              <div className="text-xs text-muted-foreground font-mono">{mockDriver.vehicleNumber}</div>
            </div>
          </div>
        </div>

        {/* KYC Documents */}
        <div className="px-4 mb-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">KYC Documents</h2>
          <div className="bg-card border border-border rounded-2xl divide-y divide-border overflow-hidden">
            {[
              { label: "Driving License", status: "verified" },
              { label: "Vehicle RC", status: "verified" },
              { label: "Aadhar Card", status: "verified" },
              { label: "Insurance", status: "verified" },
            ].map((doc, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3">
                <FileText className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm flex-1">{doc.label}</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
            ))}
          </div>
        </div>

        <div className="px-4">
          <button
            data-testid="button-logout"
            onClick={() => { logout(); setLocation("/"); }}
            className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border border-destructive/30 text-destructive text-sm font-medium"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
      <DriverBottomNav />
    </div>
  );
}
