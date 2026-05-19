import { useState } from "react";
import { motion } from "framer-motion";
import { Settings, Globe, CreditCard, Shield, Bell, Sliders } from "lucide-react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { useUIStore } from "@/store/uiStore";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const sections = [
  {
    icon: Globe,
    title: "Platform Settings",
    settings: [
      { label: "Maintenance Mode", description: "Disable app for all users", type: "switch", value: false },
      { label: "New Registrations", description: "Allow new rider sign-ups", type: "switch", value: true },
      { label: "Driver Onboarding", description: "Allow new driver registrations", type: "switch", value: true },
    ],
  },
  {
    icon: CreditCard,
    title: "Payment Settings",
    settings: [
      { label: "Cash Payments", description: "Allow cash payment for rides", type: "switch", value: true },
      { label: "UPI Payments", description: "Enable UPI as payment method", type: "switch", value: true },
      { label: "Wallet Payments", description: "Enable in-app wallet", type: "switch", value: true },
    ],
  },
  {
    icon: Bell,
    title: "Notifications",
    settings: [
      { label: "Push Notifications", description: "Send push alerts to users", type: "switch", value: true },
      { label: "SMS Alerts", description: "Send SMS for ride updates", type: "switch", value: false },
      { label: "Email Receipts", description: "Send email after ride", type: "switch", value: true },
    ],
  },
];

export default function AdminSettingsPage() {
  const { sidebarCollapsed } = useUIStore();
  const [values, setValues] = useState<Record<string, boolean>>({});

  const toggle = (key: string, def: boolean) => setValues((v) => ({ ...v, [key]: !(v[key] ?? def) }));

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <main className="flex-1 overflow-auto transition-all duration-300" style={{ marginLeft: sidebarCollapsed ? 72 : 240 }}>
        <div className="p-6 max-w-3xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-muted-foreground text-sm">Configure platform-wide settings</p>
          </div>

          <div className="space-y-4">
            {sections.map((section, si) => {
              const Icon = section.icon;
              return (
                <motion.div
                  key={section.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: si * 0.08 }}
                  className="bg-card border border-border rounded-2xl overflow-hidden"
                >
                  <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
                    <Icon className="w-4 h-4 text-primary" />
                    <span className="font-semibold">{section.title}</span>
                  </div>
                  <div className="divide-y divide-border">
                    {section.settings.map((s) => {
                      const key = `${section.title}-${s.label}`;
                      const val = values[key] ?? s.value;
                      return (
                        <div key={s.label} className="flex items-center justify-between px-5 py-4">
                          <div>
                            <div className="text-sm font-medium">{s.label}</div>
                            <div className="text-xs text-muted-foreground">{s.description}</div>
                          </div>
                          <Switch
                            data-testid={`switch-${s.label.toLowerCase().replace(/\s+/g, '-')}`}
                            checked={val}
                            onCheckedChange={() => toggle(key, s.value)}
                          />
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}

            {/* Fare Config */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24 }}
              className="bg-card border border-border rounded-2xl overflow-hidden"
            >
              <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
                <Sliders className="w-4 h-4 text-primary" />
                <span className="font-semibold">Fare Configuration</span>
              </div>
              <div className="p-5 space-y-3">
                {[
                  { label: "Base Fare (Bike)", value: "25" },
                  { label: "Per KM Rate (Bike)", value: "8" },
                  { label: "Base Fare (Auto)", value: "35" },
                  { label: "Per KM Rate (Auto)", value: "12" },
                ].map((f) => (
                  <div key={f.label} className="flex items-center justify-between gap-4">
                    <span className="text-sm text-muted-foreground">{f.label}</span>
                    <Input defaultValue={f.value} className="w-24 h-8 text-sm rounded-lg text-right" data-testid={`input-fare-${f.label.toLowerCase().replace(/\s+/g, '-')}`} />
                  </div>
                ))}
                <Button className="w-full mt-2 bg-gradient-to-r from-violet-600 to-purple-700 border-0 rounded-xl h-9 text-sm" data-testid="button-save-settings">
                  Save Configuration
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
