import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Zap, Star, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DriverBottomNav } from "@/components/DriverBottomNav";

export default function DriverRideRequestPage() {
  const [, setLocation] = useLocation();
  const [countdown, setCountdown] = useState(20);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearInterval(interval); setLocation("/driver/dashboard"); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 pb-24">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="relative w-24 h-24 mx-auto mb-4">
            <svg className="w-24 h-24 -rotate-90">
              <circle cx="48" cy="48" r="40" fill="none" stroke="hsl(var(--border))" strokeWidth="5" />
              <circle
                cx="48" cy="48" r="40" fill="none"
                stroke="hsl(142 72% 50%)" strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 40}`}
                strokeDashoffset={`${2 * Math.PI * 40 * (1 - countdown / 20)}`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-emerald-400">{countdown}</span>
            </div>
          </div>
          <h2 className="text-xl font-bold">New Ride Request</h2>
          <p className="text-muted-foreground text-sm">Accept before timer runs out</p>
        </div>

        <div className="bg-card border border-border rounded-3xl p-5 mb-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center font-bold text-lg">P</div>
            <div className="flex-1">
              <div className="font-semibold">Priya Sharma</div>
              <div className="flex items-center gap-1 text-xs text-amber-400"><Star className="w-3 h-3 fill-amber-400" /> 4.7 rating</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">₹95</div>
              <div className="text-xs text-muted-foreground">6.1 km</div>
            </div>
          </div>
          <div className="space-y-2 bg-secondary rounded-xl p-3">
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-muted-foreground text-xs">From</span>
              <span className="font-medium text-xs">Lajpat Nagar Metro</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="w-3.5 h-3.5 text-violet-400" />
              <span className="text-muted-foreground text-xs">To</span>
              <span className="font-medium text-xs">Greater Kailash II</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" className="flex-1 h-13 rounded-xl border-red-500/30 text-red-400" onClick={() => setLocation("/driver/dashboard")}>
            Decline
          </Button>
          <Button className="flex-1 h-13 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 border-0" onClick={() => setLocation("/driver/navigation")}>
            <Zap className="w-4 h-4 mr-2" /> Accept
          </Button>
        </div>
      </div>
      <DriverBottomNav />
    </div>
  );
}
