import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Bike, MapPin, Clock } from "lucide-react";
import { DriverBottomNav } from "@/components/DriverBottomNav";
import { Badge } from "@/components/ui/badge";

const driverRideHistory = [
  { id: "dr1", pickup: "Sector 18, Noida", drop: "Cyber Hub, Gurugram", fare: 145, distance: 28.4, date: "2026-05-19T08:30:00Z", status: "completed" as const },
  { id: "dr2", pickup: "Lajpat Nagar Metro", drop: "Greater Kailash", fare: 85, distance: 6.1, date: "2026-05-18T14:00:00Z", status: "completed" as const },
  { id: "dr3", pickup: "Connaught Place", drop: "Dwarka Sec 10", fare: 180, distance: 22.3, date: "2026-05-17T11:00:00Z", status: "completed" as const },
  { id: "dr4", pickup: "Saket Mall", drop: "Malviya Nagar", fare: 55, distance: 3.8, date: "2026-05-17T09:30:00Z", status: "cancelled" as const },
];

export default function DriverHistoryPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-[430px] mx-auto">
        <div className="px-4 pt-12 pb-4 flex items-center gap-3">
          <button data-testid="button-back" onClick={() => setLocation("/driver/dashboard")} className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Ride History</h1>
        </div>
        <div className="px-4 space-y-3">
          {driverRideHistory.map((ride, i) => (
            <motion.div
              key={ride.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              data-testid={`card-driver-ride-${ride.id}`}
              className="bg-card border border-border rounded-2xl p-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                  <Bike className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(ride.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                    </span>
                    <Badge variant={ride.status === "completed" ? "secondary" : "destructive"} className="text-[10px]">{ride.status}</Badge>
                  </div>
                  <div className="flex items-start gap-2 mb-1">
                    <MapPin className="w-3 h-3 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span className="text-xs truncate">{ride.pickup}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3 h-3 text-violet-400 flex-shrink-0 mt-0.5" />
                    <span className="text-xs font-medium truncate">{ride.drop}</span>
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-xs text-muted-foreground">{ride.distance} km</span>
                    <span className="font-bold text-sm text-emerald-400">₹{ride.fare}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      <DriverBottomNav />
    </div>
  );
}
