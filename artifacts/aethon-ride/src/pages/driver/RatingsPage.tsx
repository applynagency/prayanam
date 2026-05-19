import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Star } from "lucide-react";
import { DriverBottomNav } from "@/components/DriverBottomNav";
import { mockDriver } from "@/mock-data";
import { Progress } from "@/components/ui/progress";

const reviews = [
  { id: "rv1", rider: "Priya S.", rating: 5, comment: "Very smooth ride, very professional driver!", date: "May 18" },
  { id: "rv2", rider: "Arjun M.", rating: 5, comment: "Punctual and polite. Knew all the shortcuts!", date: "May 17" },
  { id: "rv3", rider: "Sneha P.", rating: 4, comment: "Good ride, comfortable and safe.", date: "May 16" },
  { id: "rv4", rider: "Rohan G.", rating: 5, comment: "Best driver I've had on Aethon!", date: "May 15" },
  { id: "rv5", rider: "Meena R.", rating: 4, comment: "Clean bike, nice ride.", date: "May 14" },
];

const ratingCounts: Record<number, number> = { 5: 82, 4: 12, 3: 4, 2: 1, 1: 1 };

export default function DriverRatingsPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-[430px] mx-auto">
        <div className="px-4 pt-12 pb-4 flex items-center gap-3">
          <button data-testid="button-back" onClick={() => setLocation("/driver/dashboard")} className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Ratings & Reviews</h1>
        </div>

        {/* Overall */}
        <div className="mx-4 mb-5 bg-card border border-border rounded-3xl p-5" data-testid="card-overall-rating">
          <div className="flex items-center gap-5">
            <div className="text-center">
              <div className="text-5xl font-bold">{mockDriver.rating}</div>
              <div className="flex gap-0.5 mt-1 justify-center">
                {[1,2,3,4,5].map((s) => (
                  <Star key={s} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <div className="text-xs text-muted-foreground mt-1">{mockDriver.totalRides} rides</div>
            </div>
            <div className="flex-1 space-y-1.5">
              {[5, 4, 3, 2, 1].map((star) => (
                <div key={star} className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground w-4 text-right">{star}</span>
                  <Progress value={ratingCounts[star]} className="flex-1 h-1.5" />
                  <span className="text-xs text-muted-foreground w-6">{ratingCounts[star]}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="px-4 space-y-3">
          {reviews.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              data-testid={`card-review-${review.id}`}
              className="bg-card border border-border rounded-2xl p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-secondary flex items-center justify-center font-bold text-sm">
                    {review.rider[0]}
                  </div>
                  <span className="text-sm font-medium">{review.rider}</span>
                </div>
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: review.rating }, (_, s) => (
                    <Star key={s} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{review.comment}</p>
              <p className="text-xs text-muted-foreground/60 mt-1">{review.date}</p>
            </motion.div>
          ))}
        </div>
      </div>
      <DriverBottomNav />
    </div>
  );
}
