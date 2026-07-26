"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { X, User, Mail, Loader2 } from "lucide-react";
import { useUserStore } from "@/store/useUserStore";

interface RegisterModalProps {
  open: boolean;
  onClose: () => void;
}

export function RegisterModal({ open, onClose }: RegisterModalProps) {
  const router = useRouter();
  const saveUserName = useUserStore((s) => s.setName);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) router.prefetch("/dashboard");
  }, [open, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    saveUserName(name);
    router.push("/dashboard");
  };

  const handleClose = () => {
    if (!isSubmitting) onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleClose} />
          <motion.div
            className="relative w-full max-w-md rounded-3xl overflow-hidden"
            style={{
              background: "rgba(0,0,0,0.85)",
              backdropFilter: "blur(24px)",
              border: "1px solid rgba(255,255,255,0.10)",
              boxShadow: "0 24px 80px rgba(0,0,0,0.5)",
            }}
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {isSubmitting ? (
              <div className="p-10 text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" style={{ color: "#3b82f6" }} />
                <p className="text-sm font-medium text-white">Creating your account...</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between px-8 pt-8 pb-4">
                  <h3 className="text-xl font-bold text-white">Create Your Account</h3>
                  <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/5 transition-colors">
                    <X className="w-4 h-4 text-zinc-500" />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="px-8 pb-8 space-y-5">
                  <div>
                    <label className="block text-xs font-semibold mb-1.5 flex items-center gap-1.5 text-zinc-400">
                      <User className="w-3.5 h-3.5" /> Full Name
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all duration-200 focus:ring-2 bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:border-blue-500/50 focus:ring-blue-500/20"
                      placeholder="e.g., Jane Doe"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5 flex items-center gap-1.5 text-zinc-400">
                      <Mail className="w-3.5 h-3.5" /> Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl px-4 py-3 text-sm outline-none transition-all duration-200 focus:ring-2 bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:border-blue-500/50 focus:ring-blue-500/20"
                      placeholder="e.g., jane@example.com"
                    />
                  </div>

                  <motion.button
                    type="submit"
                    className="w-full rounded-xl py-3.5 text-sm font-semibold text-white transition-all"
                    style={{
                      background: "#3b82f6",
                      boxShadow: "0 4px 16px rgba(59,130,246,0.3)",
                    }}
                    whileHover={{ scale: 1.01, boxShadow: "0 8px 28px rgba(59,130,246,0.4)" }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Start Free
                  </motion.button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
