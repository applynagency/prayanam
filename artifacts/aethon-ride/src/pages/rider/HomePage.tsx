import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Search, MapPin, Bike, Car, Package, Navigation2, Bell, Clock, ChevronRight, Zap } from "lucide-react";
import { RiderBottomNav } from "@/components/RiderBottomNav";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { mockRider, mockRideHistory, mockPromos } from "@/mock-data";
import { Badge } from "@/components/ui/badge";

const rideCategories = [
  { label: "Bike", icon: Bike, color: "bg-violet-500/10 text-violet-400", href: "/rider/ride-options" },
  { label: "Auto", icon: Navigation2, color: "bg-amber-500/10 text-amber-400", href: "/rider/ride-options" },
  { label: "Cab", icon: Car, color: "bg-blue-500/10 text-blue-400", href: "/rider/ride-options" },
  { label: "Parcel", icon: Package, color: "bg-pink-500/10 text-pink-400", href: "/rider/ride-options" },
];

export default function RiderHomePage() {
  const [, setLocation] = useLocation();
  const [searchFocused, setSearchFocused] = useState(false);
  const recentRides = mockRideHistory.slice(0, 3);

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-[430px] mx-auto">
        {/* Header */}
        <div className="px-4 pt-12 pb-4 flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">Good morning,</p>
            <h1 className="text-xl font-bold">{mockRider.name.split(" ")[0]} 👋</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              data-testid="button-notifications"
              onClick={() => setLocation("/rider/notifications")}
              className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center relative"
            >
              <Bell className="w-5 h-5 text-muted-foreground" />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
            </button>
            <img
              src={mockRider.avatar}
              alt={mockRider.name}
              className="w-10 h-10 rounded-xl border border-border"
              data-testid="img-avatar"
            />
          </div>
        </div>

        {/* Map */}
        <div className="mx-4 mb-4 relative">
          <MapPlaceholder className="h-44 rounded-2xl" />
          <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-card/90 backdrop-blur px-3 py-1.5 rounded-xl border border-border/50">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-medium">Current Location</span>
          </div>
        </div>

        {/* Search */}
        <div className="px-4 mb-5">
          <motion.div
            animate={{ scale: searchFocused ? 1.01 : 1 }}
            className="flex items-center gap-3 bg-card border border-border rounded-2xl px-4 py-3.5 cursor-pointer shadow-sm"
            onClick={() => setLocation("/rider/select-location")}
            data-testid="button-search-destination"
          >
            <Search className="w-5 h-5 text-primary" />
            <span className="text-muted-foreground text-sm">Where are you going?</span>
            <div className="ml-auto bg-primary/10 rounded-lg px-2 py-1">
              <span className="text-primary text-xs font-medium">Go</span>
            </div>
          </motion.div>
        </div>

        {/* Quick Locations */}
        <div className="px-4 mb-5 flex gap-2">
          {mockRider.savedLocations.map((loc) => (
            <button
              key={loc.id}
              data-testid={`button-saved-${loc.type}`}
              onClick={() => setLocation("/rider/select-location")}
              className="flex items-center gap-2 bg-secondary rounded-xl px-3 py-2 flex-1"
            >
              <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
              <div className="text-left min-w-0">
                <div className="text-xs font-medium">{loc.label}</div>
                <div className="text-[10px] text-muted-foreground truncate">{loc.address.split(",")[0]}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Ride Categories */}
        <div className="px-4 mb-5">
          <h2 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wider">Book a Ride</h2>
          <div className="grid grid-cols-4 gap-2">
            {rideCategories.map((cat) => {
              const Icon = cat.icon;
              return (
                <motion.button
                  key={cat.label}
                  whileTap={{ scale: 0.95 }}
                  data-testid={`button-category-${cat.label.toLowerCase()}`}
                  onClick={() => setLocation(cat.href)}
                  className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-card border border-border"
                >
                  <div className={`w-10 h-10 rounded-xl ${cat.color} flex items-center justify-center`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium">{cat.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Promo Banner */}
        <div className="px-4 mb-5">
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 to-purple-700 p-4 cursor-pointer"
            data-testid="promo-banner"
          >
            <div className="absolute right-0 top-0 bottom-0 w-24 opacity-10">
              <Zap className="w-24 h-24 text-white" />
            </div>
            <Badge className="bg-white/20 text-white border-0 mb-2 text-xs">{mockPromos[0].code}</Badge>
            <p className="text-white font-semibold text-sm">{mockPromos[0].description}</p>
            <p className="text-white/70 text-xs mt-1">Expires {mockPromos[0].expiresAt}</p>
          </motion.div>
        </div>

        {/* Recent Rides */}
        <div className="px-4 mb-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Recent Rides</h2>
            <button
              onClick={() => setLocation("/rider/history")}
              className="text-primary text-xs font-medium flex items-center gap-1"
            >
              View all <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-2">
            {recentRides.map((ride, i) => (
              <motion.div
                key={ride.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                data-testid={`card-recent-ride-${ride.id}`}
                className="flex items-center gap-3 bg-card border border-border rounded-2xl p-3"
              >
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{ride.drop}</div>
                  <div className="text-xs text-muted-foreground">₹{ride.fare} · {ride.distance} km</div>
                </div>
                <Badge
                  variant={ride.status === "completed" ? "secondary" : "destructive"}
                  className="text-[10px] capitalize shrink-0"
                >
                  {ride.status}
                </Badge>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      <RiderBottomNav />
    </div>
  );
}
