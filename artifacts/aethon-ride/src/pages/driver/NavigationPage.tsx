import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Phone, MessageCircle, Navigation, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { DriverBottomNav } from "@/components/DriverBottomNav";
import { Badge } from "@/components/ui/badge";

export default function DriverNavigationPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col pb-24">
      <div className="max-w-[430px] mx-auto w-full flex flex-col flex-1">
        <MapPlaceholder className="flex-1 min-h-64" showRoute />

        <motion.div
          initial={{ y: 50 }}
          animate={{ y: 0 }}
          className="bg-card border-t border-border rounded-t-3xl p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold">Active Ride</span>
            <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-xs">In Progress</Badge>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-secondary flex items-center justify-center font-bold flex-shrink-0">P</div>
            <div className="flex-1">
              <div className="font-bold">Priya Sharma</div>
              <div className="text-xs text-muted-foreground">+91 98765 43210</div>
            </div>
            <div className="flex gap-2">
              <button data-testid="button-call" className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                <Phone className="w-4 h-4 text-emerald-400" />
              </button>
              <button data-testid="button-message" className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-blue-400" />
              </button>
            </div>
          </div>

          <div className="bg-secondary rounded-2xl p-3 mb-4 space-y-2">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-muted-foreground">Pickup:</span>
              <span className="font-medium">Lajpat Nagar Metro</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-2 h-2 rounded-full bg-violet-500" />
              <span className="text-muted-foreground">Drop:</span>
              <span className="font-medium">Greater Kailash II</span>
            </div>
          </div>

          <div className="flex gap-2 mb-3">
            {[
              { label: "Fare", value: "₹95" },
              { label: "Distance", value: "6.1 km" },
              { label: "ETA", value: "18 min" },
            ].map((s) => (
              <div key={s.label} className="flex-1 bg-secondary rounded-xl p-2.5 text-center">
                <div className="font-bold text-sm">{s.value}</div>
                <div className="text-[10px] text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>

          <Button
            data-testid="button-complete-ride"
            className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 border-0"
            onClick={() => setLocation("/driver/dashboard")}
          >
            <CheckCircle2 className="w-4 h-4 mr-2" /> Complete Ride
          </Button>
        </motion.div>
      </div>
      <DriverBottomNav />
    </div>
  );
}
