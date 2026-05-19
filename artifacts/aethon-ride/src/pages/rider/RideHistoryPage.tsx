import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Bike, Car, Package, Navigation2, Star, Clock } from "lucide-react";
import { RiderBottomNav } from "@/components/RiderBottomNav";
import { mockRideHistory } from "@/mock-data";
import { Badge } from "@/components/ui/badge";

const typeIcons: Record<string, React.ElementType> = {
  bike: Bike,
  auto: Navigation2,
  cab: Car,
  parcel: Package,
};

const typeColors: Record<string, string> = {
  bike: "bg-violet-500/10 text-violet-400",
  auto: "bg-amber-500/10 text-amber-400",
  cab: "bg-blue-500/10 text-blue-400",
  parcel: "bg-pink-500/10 text-pink-400",
};

export default function RideHistoryPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-[430px] mx-auto">
        <div className="px-4 pt-12 pb-4 flex items-center gap-3">
          <button data-testid="button-back" onClick={() => setLocation("/rider/home")} className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Ride History</h1>
        </div>

        <div className="px-4 space-y-3">
          {mockRideHistory.map((ride, i) => {
            const Icon = typeIcons[ride.rideType];
            return (
              <motion.div
                key={ride.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                data-testid={`card-ride-${ride.id}`}
                className="bg-card border border-border rounded-2xl p-4"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${typeColors[ride.rideType]}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm capitalize">{ride.rideType} Ride</span>
                      <Badge variant={ride.status === "completed" ? "secondary" : "destructive"} className="text-[10px] capitalize">
                        {ride.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground truncate mb-0.5">{ride.pickup}</div>
                    <div className="text-xs font-medium truncate">{ride.drop}</div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {new Date(ride.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                        · {ride.distance} km
                      </div>
                      <div className="flex items-center gap-2">
                        {ride.status === "completed" && ride.rating > 0 && (
                          <div className="flex items-center gap-0.5 text-xs">
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            {ride.rating}
                          </div>
                        )}
                        <span className="font-bold text-sm">₹{ride.fare}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
      <RiderBottomNav />
    </div>
  );
}
