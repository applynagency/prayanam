import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Bike, Car, Package, Navigation2, Clock, CreditCard, Wallet, Banknote, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MapPlaceholder } from "@/components/MapPlaceholder";
import { useRideStore } from "@/store/rideStore";
import { cn } from "@/lib/utils";

const rideIcons: Record<string, React.ElementType> = {
  bike: Bike,
  auto: Navigation2,
  cab: Car,
  parcel: Package,
};

const paymentOptions = [
  { id: "cash" as const, label: "Cash", icon: Banknote },
  { id: "wallet" as const, label: "Wallet", icon: Wallet },
  { id: "upi" as const, label: "UPI", icon: CreditCard },
];

export default function RideOptionsPage() {
  const [, setLocation] = useLocation();
  const { fareOptions, selectedFare, setSelectedFare, paymentMethod, setPaymentMethod, pickup, drop } = useRideStore();

  const handleBook = () => {
    if (!selectedFare) return;
    setLocation("/rider/searching");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-[430px] mx-auto">
        {/* Map */}
        <div className="relative">
          <MapPlaceholder className="h-52" showRoute />
          <button
            data-testid="button-back"
            onClick={() => setLocation("/rider/select-location")}
            className="absolute top-12 left-4 w-10 h-10 rounded-xl bg-card/90 backdrop-blur border border-border flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 -mt-4 relative z-10">
          {/* Route card */}
          <div className="bg-card border border-border rounded-2xl p-3 mb-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-center gap-1">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <div className="w-px h-6 bg-border" />
                <div className="w-2.5 h-2.5 rounded-full bg-violet-500" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground truncate">{pickup?.address || "Current Location, Noida"}</p>
                <p className="text-sm font-medium truncate mt-1">{drop?.address || "Cyber Hub, Gurugram"}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />{selectedFare?.eta || "–"} min
                </div>
              </div>
            </div>
          </div>

          {/* Ride Options */}
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Choose a Ride</h2>
          <div className="space-y-2 mb-5">
            {fareOptions.map((opt, i) => {
              const Icon = rideIcons[opt.type];
              const isSelected = selectedFare?.type === opt.type;
              return (
                <motion.button
                  key={opt.type}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  whileTap={{ scale: 0.98 }}
                  data-testid={`button-ride-option-${opt.type}`}
                  onClick={() => setSelectedFare(opt)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3.5 rounded-2xl border transition-all",
                    isSelected ? "border-primary bg-primary/5" : "border-border bg-card"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
                    isSelected ? "bg-primary/15" : "bg-secondary"
                  )}>
                    <Icon className={cn("w-6 h-6", isSelected ? "text-primary" : "text-muted-foreground")} />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-sm">{opt.label}</div>
                    <div className="text-xs text-muted-foreground">{opt.description}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-bold">₹{opt.fare}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                      <Clock className="w-3 h-3" />{opt.eta} min
                    </div>
                  </div>
                  {isSelected && (
                    <motion.div
                      layoutId="rideSelector"
                      className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0"
                    >
                      <div className="w-2 h-2 rounded-full bg-white" />
                    </motion.div>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Payment Method */}
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Payment</h2>
            <div className="flex gap-2">
              {paymentOptions.map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    data-testid={`button-payment-${opt.id}`}
                    onClick={() => setPaymentMethod(opt.id)}
                    className={cn(
                      "flex-1 flex items-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all",
                      paymentMethod === opt.id ? "border-primary bg-primary/5 text-primary" : "border-border bg-card text-muted-foreground"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Book Button */}
          <Button
            data-testid="button-book-ride"
            className="w-full h-14 rounded-2xl text-base font-bold bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-700 hover:to-purple-800 border-0 shadow-lg shadow-violet-500/25"
            disabled={!selectedFare}
            onClick={handleBook}
          >
            {selectedFare ? `Book ${selectedFare.label} · ₹${selectedFare.fare}` : "Select a ride type"}
          </Button>
          <div className="h-8" />
        </div>
      </div>
    </div>
  );
}
