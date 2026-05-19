import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Zap, Phone, ArrowLeft, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/authStore";

export default function RiderLoginPage() {
  const [, setLocation] = useLocation();
  const { login } = useAuthStore();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [loading, setLoading] = useState(false);

  const handleSendOtp = () => {
    if (phone.length < 10) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep("otp"); }, 1200);
  };

  const handleVerify = () => {
    setLoading(true);
    setTimeout(() => {
      login("rider");
      setLocation("/rider/home");
    }, 1000);
  };

  const handleDemoLogin = () => {
    login("rider");
    setLocation("/rider/home");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-800 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-violet-500/30">
            <Zap className="w-7 h-7 text-white" fill="white" />
          </div>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-muted-foreground text-sm mt-1">Sign in to your Aethon account</p>
        </motion.div>

        <motion.div
          key={step}
          initial={{ opacity: 0, x: step === "otp" ? 30 : 0 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          {step === "phone" ? (
            <>
              <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center flex-shrink-0">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground block mb-1">Mobile Number</label>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-muted-foreground">+91</span>
                      <Input
                        data-testid="input-phone"
                        type="tel"
                        placeholder="9876543210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                        className="border-0 shadow-none p-0 text-base font-medium h-auto focus-visible:ring-0"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <Button
                data-testid="button-send-otp"
                className="w-full h-12 rounded-xl text-base font-semibold bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-700 hover:to-purple-800 border-0"
                onClick={handleSendOtp}
                disabled={phone.length < 10 || loading}
              >
                {loading ? "Sending OTP..." : "Get OTP"}
              </Button>
            </>
          ) : (
            <>
              <button
                onClick={() => setStep("phone")}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <div className="text-center mb-2">
                <Shield className="w-8 h-8 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Enter the 4-digit code sent to <br /><strong className="text-foreground">+91 {phone}</strong></p>
              </div>
              <div className="flex gap-3 justify-center">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    data-testid={`input-otp-${i}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, "");
                      const next = [...otp];
                      next[i] = v;
                      setOtp(next);
                      if (v && i < 3) (document.querySelector(`[data-testid="input-otp-${i + 1}"]`) as HTMLInputElement)?.focus();
                    }}
                    className="w-14 h-14 text-center text-xl font-bold rounded-xl border border-border bg-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                ))}
              </div>
              <Button
                data-testid="button-verify-otp"
                className="w-full h-12 rounded-xl text-base font-semibold bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-700 hover:to-purple-800 border-0"
                onClick={handleVerify}
                disabled={otp.join("").length < 4 || loading}
              >
                {loading ? "Verifying..." : "Verify & Continue"}
              </Button>
            </>
          )}

          <div className="relative flex items-center gap-3">
            <div className="flex-1 border-t border-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="flex-1 border-t border-border" />
          </div>

          <Button
            data-testid="button-demo-login"
            variant="outline"
            className="w-full h-12 rounded-xl text-sm"
            onClick={handleDemoLogin}
          >
            Demo Login (Skip Auth)
          </Button>
        </motion.div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          By continuing, you agree to our Terms & Privacy Policy
        </p>
      </div>
    </div>
  );
}
