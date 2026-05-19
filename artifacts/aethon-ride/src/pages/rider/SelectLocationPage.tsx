import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Search, MapPin, Navigation, Clock, Home, Briefcase } from "lucide-react";
import { Input } from "@/components/ui/input";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { useRideStore } from "@/store/rideStore";
import { mockRider } from "@/mock-data";

const suggestions = [
  "Cyber Hub, DLF Cyber City, Gurugram",
  "Connaught Place, New Delhi",
  "Indira Gandhi International Airport",
  "Lajpat Nagar Market, New Delhi",
  "Saket Select City Walk Mall",
  "Hauz Khas Village, New Delhi",
];

export default function SelectLocationPage() {
  const [, setLocation] = useLocation();
  const { setPickup, setDrop } = useRideStore();
  const [dropText, setDropText] = useState("");

  const handleSelect = (address: string) => {
    setPickup({ address: "Current Location, Noida", lat: 28.5709, lng: 77.3219 });
    setDrop({ address, lat: 28.4954, lng: 77.0888 });
    setLocation("/rider/ride-options");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[430px] mx-auto">
        {/* Header */}
        <div className="px-4 pt-12 pb-4 flex items-center gap-3">
          <button
            data-testid="button-back"
            onClick={() => setLocation("/rider/home")}
            className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold">Select Location</h1>
        </div>

        {/* Location inputs */}
        <div className="px-4 mb-4 space-y-2">
          <div className="flex items-center gap-3 bg-card border border-border rounded-2xl px-4 py-3">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 flex-shrink-0" />
            <span className="text-sm text-muted-foreground">Current Location, Noida</span>
          </div>
          <div className="flex items-center gap-3 bg-card border border-primary/40 rounded-2xl px-4 py-3">
            <Search className="w-4 h-4 text-primary flex-shrink-0" />
            <Input
              data-testid="input-drop-location"
              placeholder="Where to?"
              value={dropText}
              onChange={(e) => setDropText(e.target.value)}
              className="border-0 shadow-none p-0 h-auto focus-visible:ring-0 text-sm"
              autoFocus
            />
          </div>
        </div>

        {/* Map */}
        <div className="px-4 mb-4">
          <MapPlaceholder className="h-36 rounded-2xl" />
        </div>

        {/* Saved Locations */}
        <div className="px-4 mb-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Saved Places</p>
          <div className="space-y-2">
            {mockRider.savedLocations.map((loc) => {
              const Icon = loc.type === "home" ? Home : Briefcase;
              return (
                <motion.button
                  key={loc.id}
                  whileTap={{ scale: 0.98 }}
                  data-testid={`button-saved-location-${loc.id}`}
                  onClick={() => handleSelect(loc.address)}
                  className="w-full flex items-center gap-3 bg-card border border-border rounded-2xl p-3 text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-medium capitalize">{loc.label}</div>
                    <div className="text-xs text-muted-foreground">{loc.address}</div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Suggestions */}
        <div className="px-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Popular Places</p>
          <div className="space-y-1">
            {suggestions.filter(s => !dropText || s.toLowerCase().includes(dropText.toLowerCase())).slice(0, 5).map((s, i) => (
              <motion.button
                key={i}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                data-testid={`button-suggestion-${i}`}
                onClick={() => handleSelect(s)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-secondary/50 transition-colors text-left"
              >
                <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm">{s}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
