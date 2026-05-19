import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Plus, ArrowUpRight, ArrowDownLeft, Wallet, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RiderBottomNav } from "@/components/RiderBottomNav";
import { mockRider, mockRideHistory } from "@/mock-data";
import { Badge } from "@/components/ui/badge";

const addMoneyOptions = [100, 200, 500, 1000];

const transactions = mockRideHistory.slice(0, 6).map((r, i) => ({
  id: r.id,
  type: r.status === "completed" ? (i % 3 === 0 ? "credit" : "debit") : "debit",
  label: r.status === "completed" ? (i % 3 === 0 ? "Cashback" : `Ride to ${r.drop.split(",")[0]}`) : "Cancelled Ride",
  amount: i % 3 === 0 ? 20 : r.fare,
  date: new Date(r.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
}));

export default function WalletPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-[430px] mx-auto">
        {/* Header */}
        <div className="px-4 pt-12 pb-4 flex items-center gap-3">
          <button data-testid="button-back" onClick={() => setLocation("/rider/home")} className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Wallet</h1>
        </div>

        {/* Balance Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mb-5 rounded-3xl bg-gradient-to-br from-violet-600 to-purple-800 p-5 shadow-2xl shadow-violet-500/25 text-white"
          data-testid="card-wallet-balance"
        >
          <div className="flex items-center gap-2 mb-3">
            <Wallet className="w-5 h-5 text-white/70" />
            <span className="text-sm text-white/70">Aethon Wallet</span>
          </div>
          <div className="text-4xl font-bold mb-1">₹{mockRider.walletBalance.toLocaleString()}</div>
          <div className="text-white/60 text-xs">Available balance</div>
        </motion.div>

        {/* Add Money */}
        <div className="px-4 mb-5">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Add Money</h2>
          <div className="grid grid-cols-4 gap-2 mb-3">
            {addMoneyOptions.map((amt) => (
              <button
                key={amt}
                data-testid={`button-add-${amt}`}
                className="py-2.5 rounded-xl border border-border bg-card text-sm font-medium hover:border-primary hover:bg-primary/5 transition-all"
              >
                ₹{amt}
              </button>
            ))}
          </div>
          <Button className="w-full h-12 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 border-0" data-testid="button-add-custom">
            <Plus className="w-4 h-4 mr-2" /> Add Custom Amount
          </Button>
        </div>

        {/* Payment Methods */}
        <div className="px-4 mb-5">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Payment Methods</h2>
          {[{ label: "UPI — arjun@paytm", badge: "Primary" }, { label: "HDFC Bank •••• 4218", badge: null }].map((m, i) => (
            <div key={i} className="flex items-center gap-3 bg-card border border-border rounded-2xl p-3 mb-2">
              <CreditCard className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm flex-1">{m.label}</span>
              {m.badge && <Badge variant="secondary" className="text-xs">{m.badge}</Badge>}
            </div>
          ))}
        </div>

        {/* Transactions */}
        <div className="px-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Transactions</h2>
          <div className="space-y-2">
            {transactions.map((tx, i) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                data-testid={`row-transaction-${tx.id}`}
                className="flex items-center gap-3 bg-card border border-border rounded-2xl p-3"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${tx.type === "credit" ? "bg-emerald-500/10" : "bg-red-500/10"}`}>
                  {tx.type === "credit"
                    ? <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                    : <ArrowUpRight className="w-4 h-4 text-red-400" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{tx.label}</div>
                  <div className="text-xs text-muted-foreground">{tx.date}</div>
                </div>
                <div className={`font-semibold text-sm ${tx.type === "credit" ? "text-emerald-400" : "text-foreground"}`}>
                  {tx.type === "credit" ? "+" : "-"}₹{tx.amount}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      <RiderBottomNav />
    </div>
  );
}
