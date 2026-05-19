import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Star, CheckCircle2, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRideStore } from "@/store/rideStore";
import { mockActiveRide } from "@/mock-data";

export default function CompletedPage() {
  const [, setLocation] = useLocation();
  const { activeRide, clearRide } = useRideStore();
  const ride = activeRide || mockActiveRide;
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  const handleDone = () => {
    clearRide();
    setLocation("/rider/home");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm text-center">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-emerald-500/30"
        >
          <CheckCircle2 className="w-12 h-12 text-white" strokeWidth={2.5} />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h1 className="text-2xl font-bold mb-1">Ride Complete!</h1>
          <p className="text-muted-foreground text-sm mb-6">You've arrived at your destination.</p>

          {/* Fare summary */}
          <div className="bg-card border border-border rounded-3xl p-5 mb-6 text-left space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">From</span>
              <span className="font-medium">{ride.pickup}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">To</span>
              <span className="font-medium">{ride.drop}</span>
            </div>
            <div className="border-t border-border" />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Distance</span>
              <span>{ride.distance} km</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground text-sm">Total Paid</span>
              <span className="font-bold text-xl text-primary">₹{ride.fare}</span>
            </div>
          </div>

          {/* Rating */}
          {!submitted ? (
            <div className="mb-6">
              <p className="text-sm font-medium mb-3">Rate your experience with {ride.driver.name.split(" ")[0]}</p>
              <div className="flex justify-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <motion.button
                    key={star}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                    data-testid={`button-star-${star}`}
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    onClick={() => setRating(star)}
                  >
                    <Star
                      className="w-9 h-9 transition-colors"
                      fill={(hovered || rating) >= star ? "hsl(43 96% 56%)" : "transparent"}
                      stroke={(hovered || rating) >= star ? "hsl(43 96% 56%)" : "hsl(var(--border))"}
                    />
                  </motion.button>
                ))}
              </div>
              {rating > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Button
                    data-testid="button-submit-rating"
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 border-0"
                    onClick={() => setSubmitted(true)}
                  >
                    Submit Rating
                  </Button>
                </motion.div>
              )}
            </div>
          ) : (
            <motion.p
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-emerald-400 text-sm font-medium mb-4"
            >
              Thanks for rating! Your feedback helps.
            </motion.p>
          )}

          <Button
            data-testid="button-go-home"
            variant={submitted ? "default" : "outline"}
            className={`w-full h-12 rounded-xl ${submitted ? "bg-gradient-to-r from-violet-600 to-purple-700 border-0" : ""}`}
            onClick={handleDone}
          >
            <Home className="w-4 h-4 mr-2" /> Back to Home
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
