import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Phone, AlertTriangle, Star, MapPin, Clock, Navigation } from "lucide-react";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { useRideStore } from "@/store/rideStore";
import { mockActiveRide } from "@/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function TrackingPage() {
  const [, setLocation] = useLocation();
  const { activeRide } = useRideStore();
  const ride = activeRide || mockActiveRide;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="max-w-[430px] mx-auto w-full flex flex-col flex-1">
        {/* Map */}
        <div className="relative flex-1 min-h-64">
          <MapPlaceholder className="h-full min-h-64" showRoute />

          {/* Status badge */}
          <div className="absolute top-12 left-1/2 -translate-x-1/2">
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="bg-card/95 backdrop-blur border border-border rounded-full px-4 py-2 flex items-center gap-2"
            >
              <motion.div
                className="w-2 h-2 rounded-full bg-emerald-400"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <span className="text-sm font-semibold capitalize">En Route to You</span>
            </motion.div>
          </div>
        </div>

        {/* Driver Card */}
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          transition={{ type: "spring", damping: 20, stiffness: 150 }}
          className="bg-card border-t border-border rounded-t-3xl p-4 shadow-2xl"
        >
          {/* Progress */}
          <div className="mb-4">
            <div className="flex justify-between text-xs text-muted-foreground mb-2">
              <span>Driver arriving in <strong className="text-foreground">{ride.eta} min</strong></span>
              <span>{ride.distance} km</span>
            </div>
            <Progress value={35} className="h-1.5" />
          </div>

          {/* Driver info */}
          <div className="flex items-center gap-3 mb-4">
            <img
              src={ride.driver.avatar}
              alt={ride.driver.name}
              className="w-14 h-14 rounded-2xl border border-border"
              data-testid="img-driver-avatar"
            />
            <div className="flex-1">
              <div className="font-bold text-base">{ride.driver.name}</div>
              <div className="text-xs text-muted-foreground">{ride.driver.vehicleModel}</div>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="text-xs font-mono">{ride.driver.vehicleNumber}</Badge>
                <div className="flex items-center gap-1 text-xs">
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span>{ride.driver.rating}</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                data-testid="button-call-driver"
                className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/30"
              >
                <Phone className="w-5 h-5 text-emerald-400" />
              </button>
              <button
                data-testid="button-sos"
                className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center border border-red-500/30"
              >
                <AlertTriangle className="w-5 h-5 text-red-400" />
              </button>
            </div>
          </div>

          {/* Route */}
          <div className="bg-secondary rounded-2xl p-3 mb-4 space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 flex-shrink-0" />
              <span className="text-sm truncate">{ride.pickup}</span>
            </div>
            <div className="border-t border-border/50 ml-1" />
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-violet-500 flex-shrink-0" />
              <span className="text-sm font-medium truncate">{ride.drop}</span>
            </div>
          </div>

          {/* Fare */}
          <div className="flex items-center justify-between text-sm mb-4">
            <span className="text-muted-foreground">Estimated fare</span>
            <span className="font-bold text-lg">₹{ride.fare}</span>
          </div>

          <Button
            data-testid="button-complete-ride"
            variant="outline"
            className="w-full rounded-xl h-11 text-sm"
            onClick={() => setLocation("/rider/completed")}
          >
            Mark as Completed (Demo)
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
