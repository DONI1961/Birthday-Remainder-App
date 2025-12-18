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
  Bell,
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
    gradient: "from-cyan-500 to-sky-600",
    bgGradient: "from-cyan-500/30 to-sky-600/20",
  },
  {
    icon: MessageCircle,
    title: "AI-Powered Messages",
    description:
      "Generate personalized birthday wishes with AI. Choose from funny, emotional, formal, or romantic vibes.",
    gradient: "from-indigo-500 to-purple-600",
    bgGradient: "from-indigo-500/30 to-purple-600/20",
  },
  {
    icon: Sparkles,
    title: "Auto-Send via WhatsApp",
    description:
      "Enable auto-send to automatically deliver your wishes on the perfect day. No more forgetting!",
    gradient: "from-emerald-500 to-teal-600",
    bgGradient: "from-emerald-500/30 to-teal-600/20",
  },
  {
    icon: Users,
    title: "Personal Touch",
    description:
      "Add photos and personal details to make each message unique. Your friends will feel truly special.",
    gradient: "from-sky-500 to-indigo-600",
    bgGradient: "from-sky-500/30 to-indigo-600/20",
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

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-6 relative overflow-hidden">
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
              className={`relative mb-8`}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${step.bgGradient} rounded-full blur-3xl scale-150`}
              />
              <div
                className={`relative h-32 w-32 rounded-3xl bg-gradient-to-br ${step.gradient} flex items-center justify-center shadow-2xl shadow-${step.gradient.split("-")[1]}-500/40`}
              >
                <Icon className="h-16 w-16 text-white" />
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl font-bold mb-4"
            >
              <span
                className={`bg-gradient-to-r ${step.gradient} bg-clip-text text-transparent`}
              >
                {step.title}
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-muted-foreground text-lg leading-relaxed max-w-sm"
            >
              {step.description}
            </motion.p>
          </motion.div>
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center gap-2 mt-10 mb-8"
        >
          {onboardingSteps.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentStep(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentStep
                  ? `w-8 bg-gradient-to-r ${onboardingSteps[currentStep].gradient}`
                  : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
              }`}
            />
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex items-center gap-3"
        >
          {currentStep > 0 && (
            <Button
              variant="outline"
              size="lg"
              onClick={prevStep}
              className="flex-1 h-14 rounded-2xl border-2 bg-background/50 backdrop-blur-sm"
            >
              <ChevronLeft className="h-5 w-5 mr-1" />
              Back
            </Button>
          )}
          <Button
            size="lg"
            onClick={nextStep}
            className={`flex-1 h-14 rounded-2xl bg-gradient-to-r ${step.gradient} shadow-xl hover:shadow-2xl transition-all duration-300 text-lg font-semibold`}
          >
            {currentStep === onboardingSteps.length - 1 ? (
              <>
                Get Started
                <Check className="h-5 w-5 ml-2" />
              </>
            ) : (
              <>
                Next
                <ChevronRight className="h-5 w-5 ml-1" />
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
            className="w-full mt-4 text-muted-foreground text-sm hover:text-foreground transition-colors"
          >
            Skip onboarding
          </motion.button>
        )}
      </div>
    </div>
  );
}
