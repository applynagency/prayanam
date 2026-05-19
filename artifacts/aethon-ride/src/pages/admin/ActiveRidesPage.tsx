import { motion } from "framer-motion";
import { Navigation, Clock, MapPin } from "lucide-react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { useUIStore } from "@/store/uiStore";
import { Badge } from "@/components/ui/badge";

const activeRides = [
  { id: "ar1", rider: "Arjun Mehta", driver: "Ravi Kumar", pickup: "Sector 18, Noida", drop: "Cyber Hub, Gurugram", fare: 145, status: "in_progress", rideType: "bike", eta: 12 },
  { id: "ar2", rider: "Priya Sharma", driver: "Suresh Singh", pickup: "Lajpat Nagar", drop: "Greater Kailash", fare: 95, status: "en_route", rideType: "auto", eta: 5 },
  { id: "ar3", rider: "Rohan Gupta", driver: "Amit Sharma", pickup: "Connaught Place", drop: "Dwarka Sec 10", fare: 180, status: "accepted", rideType: "cab", eta: 8 },
  { id: "ar4", rider: "Sneha Patel", driver: "Deepak Yadav", pickup: "Saket Mall", drop: "Vasant Vihar", fare: 120, status: "in_progress", rideType: "bike", eta: 15 },
  { id: "ar5", rider: "Vikram Singh", driver: "Pradeep Gupta", pickup: "Hauz Khas", drop: "IIT Gate", fare: 70, status: "en_route", rideType: "bike", eta: 3 },
];

const statusColors: Record<string, string> = {
  in_progress: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
  en_route: "bg-blue-500/10 text-blue-400 border-blue-500/30",
  accepted: "bg-amber-500/10 text-amber-400 border-amber-500/30",
};

export default function AdminActiveRidesPage() {
  const { sidebarCollapsed } = useUIStore();

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <main className="flex-1 overflow-auto transition-all duration-300" style={{ marginLeft: sidebarCollapsed ? 72 : 240 }}>
        <div className="p-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">Active Rides</h1>
              <p className="text-muted-foreground text-sm">{activeRides.length} rides in progress</p>
            </div>
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-1.5">
              <motion.div className="w-2 h-2 rounded-full bg-emerald-400" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }} />
              <span className="text-xs font-medium text-emerald-400">Live</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {activeRides.map((ride, i) => (
              <motion.div
                key={ride.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                data-testid={`card-active-ride-${ride.id}`}
                className="bg-card border border-border rounded-2xl p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <Badge className={`text-[10px] capitalize ${statusColors[ride.status]}`}>
                    {ride.status.replace("_", " ")}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" /> {ride.eta} min
                  </div>
                </div>

                <div className="space-y-2 mb-3">
                  <div className="flex items-center gap-2 text-xs">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span className="text-muted-foreground">From</span>
                    <span className="font-medium truncate">{ride.pickup}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <MapPin className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />
                    <span className="text-muted-foreground">To</span>
                    <span className="font-medium truncate">{ride.drop}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <div className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{ride.rider}</span> with <span className="font-medium text-foreground">{ride.driver}</span>
                  </div>
                  <div className="font-bold text-sm">₹{ride.fare}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
