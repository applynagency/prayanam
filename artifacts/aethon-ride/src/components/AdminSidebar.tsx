import { useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Users, Bike, Navigation, CreditCard, BarChart2,
  MessageSquare, Tag, Bell, Settings, Zap, LogOut, ChevronLeft, ChevronRight
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/admin" },
  { label: "Riders", icon: Users, href: "/admin/riders" },
  { label: "Drivers", icon: Bike, href: "/admin/drivers" },
  { label: "Active Rides", icon: Navigation, href: "/admin/active-rides" },
  { label: "Payments", icon: CreditCard, href: "/admin/payments" },
  { label: "Analytics", icon: BarChart2, href: "/admin/analytics" },
  { label: "Complaints", icon: MessageSquare, href: "/admin/complaints" },
  { label: "Coupons", icon: Tag, href: "/admin/coupons" },
  { label: "Notifications", icon: Bell, href: "/admin/notifications" },
  { label: "Settings", icon: Settings, href: "/admin/settings" },
];

export function AdminSidebar() {
  const [location, setLocation] = useLocation();
  const { logout } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 72 : 240 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed left-0 top-0 bottom-0 z-40 flex flex-col bg-sidebar border-r border-sidebar-border overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 min-h-[64px]">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-purple-800 flex items-center justify-center flex-shrink-0">
          <Zap className="w-4 h-4 text-white" fill="white" />
        </div>
        {!sidebarCollapsed && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="font-bold text-base text-sidebar-foreground whitespace-nowrap"
          >
            Aethon Admin
          </motion.span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href || (item.href === "/admin" && location === "/admin");
          return (
            <button
              key={item.href}
              data-testid={`nav-admin-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => setLocation(item.href)}
              className={cn(
                "relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left group",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="adminNavActive"
                  className="absolute inset-0 bg-primary/10 rounded-xl"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className={cn("w-4 h-4 flex-shrink-0 relative", isActive ? "text-primary" : "")} strokeWidth={isActive ? 2.5 : 1.8} />
              {!sidebarCollapsed && (
                <span className="text-sm font-medium relative whitespace-nowrap">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-2 py-3 border-t border-sidebar-border space-y-1">
        <button
          onClick={() => { logout(); setLocation("/"); }}
          data-testid="button-admin-logout"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!sidebarCollapsed && <span className="text-sm font-medium">Logout</span>}
        </button>
        <button
          onClick={toggleSidebar}
          data-testid="button-toggle-sidebar"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sidebar-foreground/50 hover:bg-sidebar-accent transition-colors"
        >
          {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {!sidebarCollapsed && <span className="text-sm">Collapse</span>}
        </button>
      </div>
    </motion.aside>
  );
}
