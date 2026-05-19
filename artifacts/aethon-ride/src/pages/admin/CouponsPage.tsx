import { motion } from "framer-motion";
import { Plus, Tag, Percent, BanknoteIcon } from "lucide-react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { useUIStore } from "@/store/uiStore";
import { mockCoupons } from "@/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export default function AdminCouponsPage() {
  const { sidebarCollapsed } = useUIStore();

  return (
    <div className="min-h-screen bg-background flex">
      <AdminSidebar />
      <main className="flex-1 overflow-auto transition-all duration-300" style={{ marginLeft: sidebarCollapsed ? 72 : 240 }}>
        <div className="p-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">Coupons</h1>
              <p className="text-muted-foreground text-sm">{mockCoupons.filter(c => c.isActive).length} active coupons</p>
            </div>
            <Button className="bg-gradient-to-r from-violet-600 to-purple-700 border-0 rounded-xl h-9 text-sm" data-testid="button-create-coupon">
              <Plus className="w-4 h-4 mr-2" /> Create Coupon
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {mockCoupons.map((coupon, i) => (
              <motion.div
                key={coupon.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                data-testid={`card-coupon-${coupon.id}`}
                className={`bg-card border rounded-2xl p-5 ${coupon.isActive ? "border-border" : "border-border/50 opacity-60"}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      {coupon.type === "percentage" ? <Percent className="w-4 h-4 text-primary" /> : <BanknoteIcon className="w-4 h-4 text-primary" />}
                    </div>
                    <div>
                      <div className="font-bold text-base font-mono">{coupon.code}</div>
                      <div className="text-xs text-muted-foreground">
                        {coupon.type === "percentage" ? `${coupon.discount}% off` : `₹${coupon.discount} flat`} · min ₹{coupon.minRideAmount}
                      </div>
                    </div>
                  </div>
                  <Badge className={`text-[10px] ${coupon.isActive ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : "bg-secondary text-muted-foreground border-border"}`}>
                    {coupon.isActive ? "Active" : "Expired"}
                  </Badge>
                </div>

                <div className="mb-3">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>Usage</span>
                    <span>{coupon.usedCount.toLocaleString()} / {coupon.maxUses.toLocaleString()}</span>
                  </div>
                  <Progress value={(coupon.usedCount / coupon.maxUses) * 100} className="h-1.5" />
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Expires {coupon.expiresAt}</span>
                  {coupon.isActive && (
                    <button className="text-red-400 hover:text-red-300 transition-colors text-xs">Deactivate</button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
