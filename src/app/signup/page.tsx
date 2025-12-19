"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card3D } from "@/components/card-3d";
import { Cake, Sparkles, ArrowRight, UserPlus } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { toast } from "sonner";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      toast.error(error.message);
      setLoading(false);
    } else {
      toast.success("Account created! You can now sign in.");
      router.push("/login");
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#02040a] px-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/4 -right-1/4 w-1/2 h-1/2 bg-indigo-500/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-1/4 -left-1/4 w-1/2 h-1/2 bg-emerald-500/10 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="flex flex-col items-center mb-10">
          <motion.div
            whileHover={{ scale: 1.05, rotate: -10 }}
            className="h-16 w-16 bg-white rounded-2xl flex items-center justify-center shadow-[0_0_50px_rgba(255,255,255,0.2)] mb-6"
          >
            <UserPlus className="h-8 w-8 text-black" />
          </motion.div>
          <h1 className="font-serif text-4xl text-white font-light text-center">
            Start <span className="italic text-emerald-500">Celebrating</span>
          </h1>
          <p className="text-zinc-500 text-sm mt-2 font-light">
            Create an account to get started
          </p>
        </div>

        <Card3D className="p-8 rounded-[32px] border border-white/5 bg-zinc-900/30 backdrop-blur-2xl" tiltAmount={2}>
          <form onSubmit={handleSignup} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold ml-1">
                Email Address
              </label>
              <Input
                type="email"
                placeholder="hello@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-zinc-950/50 border-white/5 rounded-2xl h-12 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold ml-1">
                Password
              </label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-zinc-950/50 border-white/5 rounded-2xl h-12 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-2xl bg-white text-black hover:bg-zinc-200 shadow-lg font-medium transition-all group"
            >
              {loading ? "Creating account..." : "Create Account"}
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </form>

            <div className="mt-8 pt-8 border-t border-white/5 text-center">
              <p className="text-zinc-500 text-sm font-light">
                Already have an account?{" "}
                  <Link
                    href="/login/"
                    className="text-white hover:text-emerald-400 transition-colors font-medium cursor-pointer"
                  >
                    Sign in
                  </Link>
              </p>
            </div>
        </Card3D>
      </motion.div>
    </div>
  );
}
