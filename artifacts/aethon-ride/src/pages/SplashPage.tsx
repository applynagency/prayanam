import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Users, LayoutDashboard } from "lucide-react";

export default function SplashPage() {
  const [, setLocation] = useLocation();
  const [phase, setPhase] = useState<"splash" | "selector">("splash");

  useEffect(() => {
    const t = setTimeout(() => setPhase("selector"), 2200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center overflow-hidden">
      <AnimatePresence mode="wait">
        {phase === "splash" ? (
          <motion.div
            key="splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center gap-6"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="relative"
            >
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-600 to-purple-800 flex items-center justify-center shadow-2xl shadow-violet-500/30">
                <Zap className="w-12 h-12 text-white" fill="white" />
              </div>
              <motion.div
                className="absolute inset-0 rounded-3xl bg-violet-500/40 blur-xl"
                animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0.1, 0.4] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.div>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center"
            >
              <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-violet-400 to-purple-300 bg-clip-text text-transparent">
                Aethon
              </h1>
              <p className="text-muted-foreground text-sm mt-1 tracking-widest uppercase">Ride • Fast • Smart</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex gap-1.5 mt-4"
            >
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="w-2 h-2 rounded-full bg-violet-500"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                />
              ))}
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="selector"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-full max-w-sm px-6"
          >
            <div className="text-center mb-10">
              <div className="flex items-center justify-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-purple-800 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" fill="white" />
                </div>
                <span className="text-2xl font-bold tracking-tight">Aethon Ride</span>
              </div>
              <p className="text-muted-foreground text-sm">Choose how you want to continue</p>
            </div>

            <div className="flex flex-col gap-3">
              {[
                {
                  label: "Book a Ride",
                  sub: "Get where you need to go",
                  icon: Zap,
                  href: "/rider/login",
                  gradient: "from-violet-600 to-purple-700",
                  glow: "shadow-violet-500/25",
                  delay: 0,
                },
                {
                  label: "I'm a Driver",
                  sub: "Start earning today",
                  icon: Users,
                  href: "/driver/login",
                  gradient: "from-emerald-600 to-teal-700",
                  glow: "shadow-emerald-500/25",
                  delay: 0.07,
                },
                {
                  label: "Admin Panel",
                  sub: "Manage the platform",
                  icon: LayoutDashboard,
                  href: "/admin",
                  gradient: "from-orange-600 to-amber-700",
                  glow: "shadow-orange-500/25",
                  delay: 0.14,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <motion.button
                    key={item.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: item.delay }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    data-testid={`app-selector-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                    onClick={() => setLocation(item.href)}
                    className={`flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r ${item.gradient} shadow-xl ${item.glow} text-white text-left`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center flex-shrink-0">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="font-semibold text-base">{item.label}</div>
                      <div className="text-white/70 text-sm">{item.sub}</div>
                    </div>
                    <div className="ml-auto text-white/50 text-xl">›</div>
                  </motion.button>
                );
              })}
            </div>

            <p className="text-center text-xs text-muted-foreground mt-8">
              Fast · Safe · Reliable
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
