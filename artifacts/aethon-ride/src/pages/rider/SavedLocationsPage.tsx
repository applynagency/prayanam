import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Home, Briefcase, MapPin, Plus, Trash2 } from "lucide-react";
import { RiderBottomNav } from "@/components/RiderBottomNav";
import { Button } from "@/components/ui/button";
import { mockRider } from "@/mock-data";

const typeConfig: Record<string, { icon: React.ElementType; color: string }> = {
  home: { icon: Home, color: "bg-blue-500/10 text-blue-400" },
  work: { icon: Briefcase, color: "bg-amber-500/10 text-amber-400" },
  other: { icon: MapPin, color: "bg-pink-500/10 text-pink-400" },
};

export default function SavedLocationsPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-[430px] mx-auto">
        <div className="px-4 pt-12 pb-4 flex items-center gap-3">
          <button data-testid="button-back" onClick={() => setLocation("/rider/profile")} className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Saved Locations</h1>
        </div>

        <div className="px-4 space-y-3 mb-5">
          {mockRider.savedLocations.map((loc, i) => {
            const cfg = typeConfig[loc.type];
            const Icon = cfg.icon;
            return (
              <motion.div
                key={loc.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                data-testid={`card-saved-location-${loc.id}`}
                className="flex items-center gap-3 bg-card border border-border rounded-2xl p-4"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold capitalize">{loc.label}</div>
                  <div className="text-xs text-muted-foreground truncate">{loc.address}</div>
                </div>
                <button data-testid={`button-delete-${loc.id}`} className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </div>

        <div className="px-4">
          <Button variant="outline" className="w-full h-12 rounded-2xl text-sm" data-testid="button-add-location">
            <Plus className="w-4 h-4 mr-2" /> Add New Location
          </Button>
        </div>
      </div>
      <RiderBottomNav />
    </div>
  );
}
