"use client";

import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card3D } from "@/components/card-3d";
import { Navigation } from "@/components/navigation";
import { ImmersiveBackground } from "@/components/immersive-background";
import { LoadingScreen } from "@/components/loading-screen";
import { User, LogOut, Shield, Bell, Smartphone, Sparkles, HelpCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import React from "react";

export default function ProfilePage() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();

  if (loading) return <LoadingScreen />;
  if (!user) return null;

  const handleReplayTour = () => {
    localStorage.removeItem("hasSeenOnboarding");
    toast.success("Tour reset! Taking you to the dashboard...");
    router.push("/?tour=true");
  };

  interface ProfileItem {
    icon: React.ElementType;
    label: string;
    value: string | undefined;
    onClick?: () => void;
  }

  interface ProfileSection {
    title: string;
    items: ProfileItem[];
  }

  const sections: ProfileSection[] = [
    {
      title: "Account",
      items: [
        { icon: User, label: "Personal Information", value: user.email },
        { icon: Shield, label: "Security & Password", value: "••••••••" },
      ]
    },
    {
      title: "Help & Support",
      items: [
        { 
          icon: HelpCircle, 
          label: "Show App Tour Again", 
          value: "Guided Walkthrough",
          onClick: handleReplayTour 
        },
        { icon: Sparkles, label: "What's New", value: "v1.0.0" },
      ]
    },
    {
      title: "Preferences",
      items: [
        { icon: Bell, label: "Notifications", value: "Enabled" },
        { icon: Smartphone, label: "App Version", value: "1.0.0" },
      ]
    }
  ];

  return (
    <div className="flex min-h-[100dvh] flex-col md:flex-row bg-[#02040a]">
      <ImmersiveBackground />
      <Navigation />

      <main className="flex-1 pb-32 md:pb-12 overflow-y-auto overflow-x-hidden">
        <div className="mx-auto max-w-2xl px-6 py-8 md:px-12 lg:py-16">
          <header className="mb-12 space-y-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 text-indigo-400 font-mono text-[10px] uppercase tracking-[0.3em]"
            >
              <div className="h-[1px] w-8 bg-indigo-500/50" />
              <span>Profile</span>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex items-center gap-6"
            >
              <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-rose-500 p-[1px]">
                <div className="h-full w-full rounded-[23px] bg-zinc-950 flex items-center justify-center overflow-hidden">
                  <User className="h-10 w-10 text-white/20" />
                </div>
              </div>
              <div>
                <h1 className="font-serif text-3xl text-white font-light">
                  My <span className="italic text-indigo-500">Account</span>
                </h1>
                <p className="text-zinc-500 text-sm font-light mt-1">{user.email}</p>
              </div>
            </motion.div>
          </header>

          <div className="space-y-8">
            {sections.map((section, idx) => (
              <motion.section
                key={section.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + idx * 0.1 }}
                className="space-y-4"
              >
                <h2 className="text-[10px] uppercase tracking-[0.3em] text-zinc-600 font-bold ml-1">
                  {section.title}
                </h2>
                <Card3D className="overflow-hidden rounded-3xl border border-white/5 bg-zinc-900/30 backdrop-blur-xl" tiltAmount={1}>
                  <div className="divide-y divide-white/5">
                    {section.items.map((item: ProfileItem) => (
                      <div 
                        key={item.label} 
                        onClick={() => item.onClick?.()}
                        className={cn(
                          "flex items-center justify-between p-4 hover:bg-white/5 transition-colors cursor-pointer group",
                          !item.onClick && "cursor-default hover:bg-transparent"
                        )}
                      >

                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-xl bg-zinc-950 flex items-center justify-center border border-white/5 group-hover:border-indigo-500/30 transition-colors">
                            <item.icon className="h-5 w-5 text-zinc-400 group-hover:text-indigo-400 transition-colors" />
                          </div>
                          <span className="text-sm text-zinc-300 font-light">{item.label}</span>
                        </div>
                        <span className="text-xs text-zinc-500 font-mono">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </Card3D>
              </motion.section>
            ))}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="pt-4"
            >
              <Button
                onClick={signOut}
                variant="destructive"
                className="w-full h-14 rounded-3xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/20 transition-all font-light tracking-wide gap-3"
              >
                <LogOut className="h-5 w-5" />
                Sign Out
              </Button>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
