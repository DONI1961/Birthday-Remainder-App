"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ImmersiveBackground } from "@/components/immersive-background";
import {
  Cake,
  MessageCircle,
  Sparkles,
  Users,
  ChevronRight,
  ChevronLeft,
  Check,
} from "lucide-react";

const onboardingSteps = [
  {
    icon: Cake,
    title: "Never Miss a Birthday",
    description:
      "Keep track of all your friends and family's birthdays in one place. Get reminders so you're always prepared.",
    accent: "indigo",
  },
  {
    icon: MessageCircle,
    title: "AI-Powered Messages",
    description:
      "Generate personalized birthday wishes with AI. Choose from funny, emotional, formal, or romantic vibes.",
    accent: "rose",
  },
  {
    icon: Sparkles,
    title: "Auto-Send via WhatsApp",
    description:
      "Enable auto-send to automatically deliver your wishes on the perfect day. No more forgetting!",
    accent: "amber",
  },
  {
    icon: Users,
    title: "Personal Touch",
    description:
      "Add photos and personal details to make each message unique. Your friends will feel truly special.",
    accent: "emerald",
  },
];

export default function WelcomePage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);

  const handleComplete = () => {
    localStorage.setItem("onboarding_completed", "true");
    router.push("/");
  };

  const nextStep = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const step = onboardingSteps[currentStep];
  const Icon = step.icon;

  const accentColors: Record<string, { bg: string; text: string; glow: string }> = {
    indigo: { bg: "bg-indigo-500", text: "text-indigo-500", glow: "shadow-indigo-500/30" },
    rose: { bg: "bg-rose-500", text: "text-rose-500", glow: "shadow-rose-500/30" },
    amber: { bg: "bg-amber-500", text: "text-amber-500", glow: "shadow-amber-500/30" },
    emerald: { bg: "bg-emerald-500", text: "text-emerald-500", glow: "shadow-emerald-500/30" },
  };

  const colors = accentColors[step.accent];

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 relative overflow-hidden bg-[#02040a]">
      <ImmersiveBackground />

      <div className="w-full max-w-md relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center text-center"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
              className="relative mb-12"
            >
              <div className={`absolute inset-0 ${colors.bg} rounded-full blur-[100px] opacity-20 scale-[2]`} />
              <div
                className={`relative h-32 w-32 rounded-[40px] ${colors.bg} flex items-center justify-center shadow-2xl ${colors.glow}`}
              >
                <Icon className="h-16 w-16 text-white" />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className="flex items-center gap-3 text-indigo-400 font-mono text-xs uppercase tracking-[0.3em] mb-6"
            >
              <div className="h-[1px] w-8 bg-indigo-500/50" />
              <span>Step {currentStep + 1} of {onboardingSteps.length}</span>
              <div className="h-[1px] w-8 bg-indigo-500/50" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="font-serif text-4xl md:text-5xl font-light tracking-tight text-white leading-tight mb-6"
            >
              {step.title.split(" ").slice(0, -1).join(" ")}{" "}
              <span className={`italic ${colors.text}`}>
                {step.title.split(" ").slice(-1)}
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-zinc-500 text-lg font-light leading-relaxed max-w-sm"
            >
              {step.description}
            </motion.p>
          </motion.div>
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center gap-2 mt-12 mb-10"
        >
          {onboardingSteps.map((s, index) => (
            <button
              key={index}
              onClick={() => setCurrentStep(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentStep
                  ? `w-10 ${accentColors[s.accent].bg}`
                  : "w-2 bg-zinc-800 hover:bg-zinc-700"
              }`}
            />
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex items-center gap-4"
        >
            {currentStep > 0 && (
              <Button
                variant="ghost"
                size="lg"
                onClick={prevStep}
                className="flex-1 h-12 rounded-full border border-white/10 bg-zinc-900/50 backdrop-blur-sm text-white hover:bg-zinc-800 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            )}
            <Button
              size="lg"
              onClick={nextStep}
              className={`flex-1 h-12 rounded-full ${colors.bg} shadow-xl ${colors.glow} hover:opacity-90 transition-all duration-300 text-base font-medium text-white`}
            >
              {currentStep === onboardingSteps.length - 1 ? (
                <>
                  Get Started
                  <Check className="h-4 w-4 ml-2" />
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </>
              )}
            </Button>
        </motion.div>

        {currentStep < onboardingSteps.length - 1 && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            onClick={handleComplete}
            className="w-full mt-6 text-zinc-600 text-sm hover:text-zinc-400 transition-colors font-light"
          >
            Skip onboarding
          </motion.button>
        )}
      </div>
    </div>
  );
}
