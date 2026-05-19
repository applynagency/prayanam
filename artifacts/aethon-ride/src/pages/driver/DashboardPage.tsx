import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, MapPin, Star, Zap, Gift, Clock, ChevronRight } from "lucide-react";
import { DriverBottomNav } from "@/components/DriverBottomNav";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { mockDriver } from "@/mock-data";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const incomingRide = {
  rider: "Priya Sharma",
  pickup: "Lajpat Nagar Metro",
  drop: "Greater Kailash II",
  fare: 95,
  distance: 6.1,
  eta: 3,
};

export default function DriverDashboardPage() {
  const [, setLocation] = useLocation();
  const [isOnline, setIsOnline] = useState(mockDriver.isOnline);
  const [showRequest, setShowRequest] = useState(false);
  const [countdown, setCountdown] = useState(20);

  const toggleOnline = () => {
    const newVal = !isOnline;
    setIsOnline(newVal);
    if (newVal) {
      setTimeout(() => {
        setShowRequest(true);
        const interval = setInterval(() => {
          setCountdown((c) => {
            if (c <= 1) { clearInterval(interval); setShowRequest(false); setCountdown(20); return 20; }
            return c - 1;
          });
        }, 1000);
      }, 2500);
    }
  };

  const incentivePercent = (mockDriver.earnings.incentiveProgress / mockDriver.earnings.incentiveTarget) * 100;

  return (
    <div className="min-h-screen bg-background pb-24 relative">
      <div className="max-w-[430px] mx-auto">
        {/* Header */}
        <div className="px-4 pt-12 pb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-muted-foreground text-sm">Good morning,</p>
              <h1 className="text-xl font-bold">{mockDriver.name.split(" ")[0]}</h1>
            </div>
            <img src={mockDriver.avatar} alt={mockDriver.name} className="w-10 h-10 rounded-xl border border-border" data-testid="img-driver-avatar" />
          </div>

          {/* Online Toggle */}
          <div className={`rounded-2xl p-4 border transition-all ${isOnline ? "bg-emerald-500/10 border-emerald-500/30" : "bg-card border-border"}`}>
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <motion.div
                    className={`w-3 h-3 rounded-full ${isOnline ? "bg-emerald-400" : "bg-muted-foreground"}`}
                    animate={isOnline ? { opacity: [0.5, 1, 0.5] } : {}}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                  <span className="font-bold text-base">{isOnline ? "Online" : "Offline"}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isOnline ? "You're receiving ride requests" : "Go online to earn"}
                </p>
              </div>
              <Switch
                data-testid="switch-online"
                checked={isOnline}
                onCheckedChange={toggleOnline}
                className="data-[state=checked]:bg-emerald-500 scale-125"
              />
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="px-4 mb-4">
          <MapPlaceholder className="h-40 rounded-2xl" />
        </div>

        {/* Earnings Today */}
        <div className="px-4 mb-4">
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-4 text-white shadow-xl shadow-emerald-500/25" data-testid="card-earnings">
            <p className="text-white/70 text-xs mb-1 uppercase tracking-wider">Today's Earnings</p>
            <div className="text-3xl font-bold mb-3">₹{mockDriver.earnings.today.toLocaleString()}</div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Trips", value: mockDriver.earnings.totalTrips },
                { label: "Rating", value: mockDriver.rating },
                { label: "This Week", value: `₹${(mockDriver.earnings.week / 1000).toFixed(1)}k` },
              ].map((s) => (
                <div key={s.label} className="bg-white/10 rounded-xl p-2 text-center">
                  <div className="font-bold text-sm">{s.value}</div>
                  <div className="text-[10px] text-white/70">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Incentive */}
        <div className="px-4 mb-4">
          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Gift className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-semibold">Incentive Progress</span>
              <span className="ml-auto text-xs text-muted-foreground">{mockDriver.earnings.incentiveProgress}/{mockDriver.earnings.incentiveTarget} trips</span>
            </div>
            <Progress value={incentivePercent} className="h-2 mb-2" />
            <p className="text-xs text-muted-foreground">{mockDriver.earnings.incentiveTarget - mockDriver.earnings.incentiveProgress} more trips to earn ₹500 bonus</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="px-4 mb-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Earnings", icon: TrendingUp, href: "/driver/earnings", color: "text-emerald-400" },
              { label: "History", icon: Clock, href: "/driver/history", color: "text-blue-400" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  data-testid={`button-quick-${item.label.toLowerCase()}`}
                  onClick={() => setLocation(item.href)}
                  className="flex items-center gap-3 bg-card border border-border rounded-2xl p-4"
                >
                  <Icon className={`w-5 h-5 ${item.color}`} />
                  <span className="text-sm font-medium">{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Incoming Ride Request Overlay */}
      <AnimatePresence>
        {showRequest && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50 px-4 pb-6"
          >
            <div className="bg-card border border-border rounded-3xl p-5 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-sm font-semibold">New Ride Request</span>
                </div>
                {/* Countdown ring */}
                <div className="relative w-10 h-10">
                  <svg className="w-10 h-10 -rotate-90">
                    <circle cx="20" cy="20" r="16" fill="none" stroke="hsl(var(--border))" strokeWidth="3" />
                    <circle
                      cx="20" cy="20" r="16" fill="none"
                      stroke="hsl(142 72% 50%)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 16}`}
                      strokeDashoffset={`${2 * Math.PI * 16 * (1 - countdown / 20)}`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-emerald-400">{countdown}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                  <span className="font-bold text-sm">{incomingRide.rider[0]}</span>
                </div>
                <div>
                  <div className="font-semibold text-sm">{incomingRide.rider}</div>
                  <div className="flex items-center gap-1 text-xs text-amber-400">
                    <Star className="w-3 h-3 fill-amber-400" /> 4.7
                  </div>
                </div>
                <div className="ml-auto text-right">
                  <div className="font-bold text-lg">₹{incomingRide.fare}</div>
                  <div className="text-xs text-muted-foreground">{incomingRide.distance} km</div>
                </div>
              </div>

              <div className="bg-secondary rounded-2xl p-3 mb-4 space-y-2">
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-muted-foreground">Pickup</span>
                  <span className="font-medium ml-auto">{incomingRide.pickup}</span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className="w-2 h-2 rounded-full bg-violet-500" />
                  <span className="text-muted-foreground">Drop</span>
                  <span className="font-medium ml-auto">{incomingRide.drop}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  data-testid="button-decline-ride"
                  variant="outline"
                  className="flex-1 rounded-xl border-destructive/30 text-destructive h-12"
                  onClick={() => { setShowRequest(false); setCountdown(20); }}
                >
                  Decline
                </Button>
                <Button
                  data-testid="button-accept-ride"
                  className="flex-1 rounded-xl h-12 bg-gradient-to-r from-emerald-500 to-teal-600 border-0"
                  onClick={() => { setShowRequest(false); setLocation("/driver/navigation"); }}
                >
                  <Zap className="w-4 h-4 mr-2" /> Accept
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <DriverBottomNav />
    </div>
  );
}
