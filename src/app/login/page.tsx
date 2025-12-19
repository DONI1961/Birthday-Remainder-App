"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card3D } from "@/components/card-3d";
import { Cake, Sparkles, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { toast } from "sonner";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password,
    });

    if (error) {
      console.error("Login error:", error);
      const errorMessage = error.message.toLowerCase();

      if (errorMessage.includes("confirm")) {
        toast.error("Please confirm your email address before signing in.", {
          description: "Check your spam folder for a confirmation email.",
          duration: 6000,
        });
      } else if (errorMessage.includes("invalid") && errorMessage.includes("credentials")) {
        toast.error("Invalid email or password");
      } else {
        toast.error(error.message);
      }
      setLoading(false);
    } else {
      toast.success("Welcome back!");
      router.push("/");
    }
  };

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#02040a] px-6">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-indigo-500/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-rose-500/10 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="flex flex-col items-center mb-10">
          <motion.div
            whileHover={{ scale: 1.05, rotate: 10 }}
            className="h-16 w-16 bg-white rounded-2xl flex items-center justify-center shadow-[0_0_50px_rgba(255,255,255,0.2)] mb-6"
          >
            <Cake className="h-8 w-8 text-black" />
          </motion.div>
          <h1 className="font-serif text-4xl text-white font-light text-center">
            Welcome <span className="italic text-indigo-500">Back</span>
          </h1>
          <p className="text-zinc-500 text-sm mt-2 font-light">
            Sign in to manage your celebrations
          </p>
        </div>

        <Card3D className="p-8 rounded-[32px] border border-white/5 bg-zinc-900/30 backdrop-blur-2xl" tiltAmount={2}>
          <form onSubmit={handleLogin} className="space-y-6">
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
                className="bg-zinc-950/50 border-white/5 rounded-2xl h-12 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all"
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
                className="bg-zinc-950/50 border-white/5 rounded-2xl h-12 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all"
              />
              <div className="flex justify-end pr-1 pt-1">
                <Link
                  href="/forgot-password"
                  className="text-[10px] text-zinc-500 hover:text-indigo-400 transition-colors uppercase tracking-wider font-medium"
                >
                  Forgot Password?
                </Link>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-2xl bg-white text-black hover:bg-zinc-200 shadow-lg font-medium transition-all group"
            >
              {loading ? "Signing in..." : "Sign In"}
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </form>

          <div className="mt-8 pt-8 border-t border-white/5 text-center">
            <p className="text-zinc-500 text-sm font-light">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="text-white hover:text-indigo-400 transition-colors font-medium cursor-pointer"
              >
                Create one
              </Link>
            </p>
          </div>
        </Card3D>
      </motion.div>
    </div>
  );
}
