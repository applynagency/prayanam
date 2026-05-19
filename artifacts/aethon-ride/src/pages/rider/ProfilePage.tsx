import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Star, MapPin, Wallet, Clock, ChevronRight, LogOut, Shield, HelpCircle, Bell, Moon } from "lucide-react";
import { RiderBottomNav } from "@/components/RiderBottomNav";
import { useAuthStore } from "@/store/authStore";
import { mockRider } from "@/mock-data";
import { Switch } from "@/components/ui/switch";

const menuItems = [
  { icon: MapPin, label: "Saved Locations", href: "/rider/saved-locations" },
  { icon: Clock, label: "Ride History", href: "/rider/history" },
  { icon: Wallet, label: "Wallet & Payments", href: "/rider/wallet" },
  { icon: Bell, label: "Notifications", href: "/rider/notifications" },
  { icon: Shield, label: "Safety & Privacy", href: "#" },
  { icon: HelpCircle, label: "Help & Support", href: "#" },
];

export default function ProfilePage() {
  const [, setLocation] = useLocation();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-[430px] mx-auto">
        <div className="px-4 pt-12 pb-4 flex items-center gap-3">
          <button data-testid="button-back" onClick={() => setLocation("/rider/home")} className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Profile</h1>
        </div>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mb-5 bg-card border border-border rounded-3xl p-5"
          data-testid="card-profile"
        >
          <div className="flex items-center gap-4">
            <img src={mockRider.avatar} alt={mockRider.name} className="w-16 h-16 rounded-2xl border border-border" data-testid="img-profile-avatar" />
            <div className="flex-1">
              <h2 className="text-lg font-bold">{mockRider.name}</h2>
              <p className="text-muted-foreground text-sm">{mockRider.phone}</p>
              <div className="flex items-center gap-1 mt-1">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span className="text-sm font-medium">{mockRider.rating}</span>
                <span className="text-muted-foreground text-xs">· {mockRider.totalRides} rides</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-border">
            {[
              { label: "Total Rides", value: mockRider.totalRides },
              { label: "Rating", value: mockRider.rating },
              { label: "Wallet", value: `₹${mockRider.walletBalance}` },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-bold text-lg">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Menu */}
        <div className="px-4 mb-4">
          <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
            {menuItems.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.button
                  key={item.label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  data-testid={`button-menu-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => item.href !== "#" && setLocation(item.href)}
                  className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-secondary/50 transition-colors"
                >
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm flex-1 text-left">{item.label}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </motion.button>
              );
            })}
            <div className="flex items-center gap-3 px-4 py-3.5">
              <Moon className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm flex-1">Dark Mode</span>
              <Switch defaultChecked />
            </div>
          </div>
        </div>

        <div className="px-4">
          <button
            data-testid="button-logout"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl border border-destructive/30 text-destructive text-sm font-medium"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
      <RiderBottomNav />
    </div>
  );
}
