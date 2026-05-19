import { useState } from "react";
import { motion } from "framer-motion";
import { Bell, Send, Users, Bike } from "lucide-react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { useUIStore } from "@/store/uiStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const recent = [
  { id: "n1", title: "Weekend Special", body: "Get 20% off on all rides this weekend!", target: "All Riders", sent: "May 18", count: 9234 },
  { id: "n2", title: "Driver Incentive Alert", body: "Complete 25 rides today and earn ₹500 bonus!", target: "All Drivers", sent: "May 17", count: 1847 },
  { id: "n3", title: "App Update Available", body: "Update your app for a better ride experience.", target: "All Users", sent: "May 15", count: 11081 },
];

export default function AdminNotificationsPage() {
  const { sidebarCollapsed } = useUIStore();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [target, setTarget] = useState("riders");

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <main className="flex-1 overflow-auto transition-all duration-300" style={{ marginLeft: sidebarCollapsed ? 72 : 240 }}>
        <div className="p-6 max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Notifications</h1>
            <p className="text-muted-foreground text-sm">Broadcast messages to riders and drivers</p>
          </div>

          {/* Compose */}
          <div className="bg-card border border-border rounded-2xl p-5 mb-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2"><Send className="w-4 h-4 text-primary" /> Send Notification</h2>

            <div className="space-y-4">
              <div className="flex gap-2">
                {[
                  { id: "riders", label: "All Riders", icon: Users },
                  { id: "drivers", label: "All Drivers", icon: Bike },
                  { id: "all", label: "Everyone", icon: Bell },
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      data-testid={`button-target-${t.id}`}
                      onClick={() => setTarget(t.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm border transition-all ${target === t.id ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground"}`}
                    >
                      <Icon className="w-3.5 h-3.5" /> {t.label}
                    </button>
                  );
                })}
              </div>
              <Input
                data-testid="input-notification-title"
                placeholder="Notification title..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl"
              />
              <Textarea
                data-testid="input-notification-body"
                placeholder="Notification message..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="rounded-xl min-h-[100px] resize-none"
              />
              <Button
                data-testid="button-send-notification"
                className="bg-gradient-to-r from-violet-600 to-purple-700 border-0 rounded-xl"
                disabled={!title || !body}
              >
                <Send className="w-4 h-4 mr-2" /> Send Notification
              </Button>
            </div>
          </div>

          {/* Recent */}
          <h2 className="font-semibold mb-3">Recent Broadcasts</h2>
          <div className="space-y-3">
            {recent.map((n, i) => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                data-testid={`card-broadcast-${n.id}`}
                className="bg-card border border-border rounded-2xl p-4 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Bell className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="font-semibold text-sm">{n.title}</span>
                    <span className="text-xs text-muted-foreground">{n.sent}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">{n.body}</p>
                  <div className="text-xs text-muted-foreground">
                    Sent to <strong className="text-foreground">{n.target}</strong> · {n.count.toLocaleString()} recipients
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
