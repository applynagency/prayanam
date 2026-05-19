import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowDownLeft, Wallet, BanknoteIcon } from "lucide-react";
import { DriverBottomNav } from "@/components/DriverBottomNav";
import { Button } from "@/components/ui/button";
import { mockDriver } from "@/mock-data";

const transactions = [
  { id: "t1", label: "Ride payment", amount: 145, type: "credit" as const, date: "Today, 8:35 AM" },
  { id: "t2", label: "Ride payment", amount: 85, type: "credit" as const, date: "Yesterday, 2:10 PM" },
  { id: "t3", label: "Cashout to bank", amount: 5000, type: "debit" as const, date: "May 17" },
  { id: "t4", label: "Incentive bonus", amount: 500, type: "credit" as const, date: "May 16" },
  { id: "t5", label: "Ride payment", amount: 180, type: "credit" as const, date: "May 16" },
];

export default function DriverWalletPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-[430px] mx-auto">
        <div className="px-4 pt-12 pb-4 flex items-center gap-3">
          <button data-testid="button-back" onClick={() => setLocation("/driver/dashboard")} className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-xl font-bold">Driver Wallet</h1>
        </div>

        <div className="mx-4 mb-5 bg-gradient-to-br from-emerald-600 to-teal-700 rounded-3xl p-5 text-white shadow-xl shadow-emerald-500/25" data-testid="card-driver-wallet">
          <div className="flex items-center gap-2 mb-2">
            <Wallet className="w-4 h-4 text-white/70" />
            <span className="text-xs text-white/70">Earnings Balance</span>
          </div>
          <div className="text-4xl font-bold mb-1">₹{mockDriver.earnings.today.toLocaleString()}</div>
          <div className="text-white/60 text-xs">Available for cashout</div>
        </div>

        <div className="px-4 mb-5">
          <Button className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 border-0" data-testid="button-cashout">
            <BanknoteIcon className="w-4 h-4 mr-2" /> Cashout to Bank
          </Button>
        </div>

        <div className="px-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Transactions</h2>
          <div className="space-y-2">
            {transactions.map((tx, i) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                data-testid={`row-driver-tx-${tx.id}`}
                className="flex items-center gap-3 bg-card border border-border rounded-xl p-3"
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${tx.type === "credit" ? "bg-emerald-500/10" : "bg-red-500/10"}`}>
                  <ArrowDownLeft className={`w-4 h-4 ${tx.type === "credit" ? "text-emerald-400" : "text-red-400 rotate-180"}`} />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{tx.label}</div>
                  <div className="text-xs text-muted-foreground">{tx.date}</div>
                </div>
                <div className={`font-semibold text-sm ${tx.type === "credit" ? "text-emerald-400" : "text-red-400"}`}>
                  {tx.type === "credit" ? "+" : "-"}₹{tx.amount}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      <DriverBottomNav />
    </div>
  );
}
