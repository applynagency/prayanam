import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { X, Zap } from "lucide-react";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { useRideStore } from "@/store/rideStore";
import { mockActiveRide } from "@/mock-data";

export default function SearchingPage() {
  const [, setLocation] = useLocation();
  const { selectedFare, setActiveRide } = useRideStore();
  const [dots, setDots] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setDots((d) => (d + 1) % 4), 500);
    const timer = setTimeout(() => {
      setActiveRide(mockActiveRide);
      setLocation("/rider/tracking");
    }, 4000);
    return () => { clearInterval(interval); clearTimeout(timer); };
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="max-w-[430px] mx-auto w-full flex flex-col flex-1">
        <MapPlaceholder className="flex-1" />

        <div className="p-4 space-y-4">
          <div className="bg-card border border-border rounded-3xl p-6 text-center">
            {/* Pulse rings */}
            <div className="relative w-24 h-24 mx-auto mb-4">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="absolute inset-0 rounded-full border-2 border-violet-500/40"
                  animate={{ scale: [1, 2.2], opacity: [0.6, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.6, ease: "easeOut" }}
                />
              ))}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center shadow-lg shadow-violet-500/30">
                  <Zap className="w-8 h-8 text-white" fill="white" />
                </div>
              </div>
            </div>

            <h2 className="text-xl font-bold mb-1">
              Finding your {selectedFare?.label || "ride"}{".".repeat(dots)}
            </h2>
            <p className="text-muted-foreground text-sm">Matching you with nearby drivers</p>

            <div className="flex items-center justify-center gap-2 mt-4">
              {["Searching", "Confirming", "Connecting"].map((s, i) => (
                <div key={s} className="flex items-center gap-1">
                  <motion.div
                    className="w-2 h-2 rounded-full bg-violet-500"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.25 }}
                  />
                  <span className="text-xs text-muted-foreground">{s}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            data-testid="button-cancel"
            onClick={() => setLocation("/rider/home")}
            className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border border-destructive/30 text-destructive text-sm font-medium"
          >
            <X className="w-4 h-4" /> Cancel Booking
          </button>
        </div>
      </div>
    </div>
  );
}
