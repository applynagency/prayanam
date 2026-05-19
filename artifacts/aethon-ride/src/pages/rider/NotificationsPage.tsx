import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Bell, Zap, Tag, MapPin } from "lucide-react";
import { RiderBottomNav } from "@/components/RiderBottomNav";

const notifications = [
  { id: 1, type: "promo", icon: Tag, title: "Flat ₹50 off!", body: "Use code RIDE50 on your next bike ride. Limited time offer!", time: "2m ago", read: false },
  { id: 2, type: "ride", icon: Zap, title: "Ride completed", body: "Your ride to Cyber Hub, Gurugram was completed. Rate your experience.", time: "1h ago", read: false },
  { id: 3, type: "promo", icon: Tag, title: "Weekend special offer", body: "Get 20% off on all cab rides this weekend. Don't miss out!", time: "3h ago", read: true },
  { id: 4, type: "ride", icon: MapPin, title: "Driver is approaching", body: "Ravi Kumar is 2 mins away. Vehicle: DL 5S AB 1234", time: "Yesterday", read: true },
  { id: 5, type: "promo", icon: Tag, title: "Wallet cashback credited", body: "₹20 cashback for your last ride has been credited to your wallet.", time: "Yesterday", read: true },
];

const iconColors: Record<string, string> = {
  promo: "bg-amber-500/10 text-amber-400",
  ride: "bg-violet-500/10 text-violet-400",
};

export default function NotificationsPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-[430px] mx-auto">
        <div className="px-4 pt-12 pb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button data-testid="button-back" onClick={() => setLocation("/rider/home")} className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold">Notifications</h1>
          </div>
          <button className="text-xs text-primary font-medium">Mark all read</button>
        </div>

        <div className="px-4 space-y-2">
          {notifications.map((n, i) => {
            const Icon = n.icon;
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                data-testid={`card-notification-${n.id}`}
                className={`relative flex items-start gap-3 bg-card border rounded-2xl p-3.5 ${n.read ? "border-border" : "border-primary/30 bg-primary/5"}`}
              >
                {!n.read && <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-primary" />}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${iconColors[n.type]}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0 pr-4">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-semibold">{n.title}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{n.body}</p>
                  <span className="text-[10px] text-muted-foreground/70 mt-1 block">{n.time}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
      <RiderBottomNav />
    </div>
  );
}
