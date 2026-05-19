import { useLocation } from "wouter";
import { Home, Clock, Wallet, Bell, User } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const tabs = [
  { label: "Home", icon: Home, href: "/rider/home" },
  { label: "History", icon: Clock, href: "/rider/history" },
  { label: "Wallet", icon: Wallet, href: "/rider/wallet" },
  { label: "Alerts", icon: Bell, href: "/rider/notifications" },
  { label: "Profile", icon: User, href: "/rider/profile" },
];

export function RiderBottomNav() {
  const [location, setLocation] = useLocation();

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-50">
      <div className="mx-3 mb-3 rounded-2xl border border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center justify-around px-2 py-2">
          {tabs.map((tab) => {
            const active = location === tab.href || (tab.href === "/rider/home" && location === "/rider");
            const Icon = tab.icon;
            return (
              <button
                key={tab.href}
                data-testid={`nav-${tab.label.toLowerCase()}`}
                onClick={() => setLocation(tab.href)}
                className="relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all"
              >
                {active && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="absolute inset-0 bg-primary/10 rounded-xl"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon
                  className={cn("w-5 h-5 transition-colors", active ? "text-primary" : "text-muted-foreground")}
                  strokeWidth={active ? 2.5 : 1.8}
                />
                <span className={cn("text-[10px] font-medium transition-colors", active ? "text-primary" : "text-muted-foreground")}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
