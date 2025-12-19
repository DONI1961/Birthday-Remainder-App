"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card3D } from "@/components/card-3d";
import { Lock, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        setLoading(true);

        const { error } = await supabase.auth.updateUser({
            password: password,
        });

        if (error) {
            toast.error(error.message);
            setLoading(false);
        } else {
            toast.success("Password updated successfully!");
            router.push("/login");
        }
    };

    return (
        <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#02040a] px-6">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-blue-500/10 blur-[120px] rounded-full" />
                <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-indigo-500/10 blur-[120px] rounded-full" />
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
                        <Lock className="h-8 w-8 text-black" />
                    </motion.div>
                    <h1 className="font-serif text-4xl text-white font-light text-center">
                        New <span className="italic text-blue-500">Security</span>
                    </h1>
                    <p className="text-zinc-500 text-sm mt-2 font-light">
                        Enter your new password below
                    </p>
                </div>

                <Card3D className="p-8 rounded-[32px] border border-white/5 bg-zinc-900/30 backdrop-blur-2xl" tiltAmount={2}>
                    <form onSubmit={handleUpdatePassword} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold ml-1">
                                New Password
                            </label>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="bg-zinc-950/50 border-white/5 rounded-2xl h-12 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold ml-1">
                                Confirm Password
                            </label>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                className="bg-zinc-950/50 border-white/5 rounded-2xl h-12 focus:ring-blue-500/20 focus:border-blue-500/50 transition-all"
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full h-12 rounded-2xl bg-white text-black hover:bg-zinc-200 shadow-lg font-medium transition-all group"
                        >
                            {loading ? "Updating..." : "Update Password"}
                            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </Button>
                    </form>
                </Card3D>
            </motion.div>
        </div>
    );
}
