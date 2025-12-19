"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { X, ChevronRight, ChevronLeft } from "lucide-react";
import { cn } from "../lib/utils";

interface Step {
  id: string;
  target: string;
  title: string;
  description: string;
}

const steps: Step[] = [
  {
    id: "nav-home",
    target: '[data-tour="nav-home"]',
    title: "Home Dashboard",
    description: "Your central hub for all birthday celebrations. See today's birthdays and upcoming events at a glance.",
  },
  {
    id: "dashboard-add",
    target: '[data-tour="dashboard-add"]',
    title: "Add New Celebration",
    description: "Tap here to add a new contact or import them from your phone to start tracking their special day.",
  },
  {
    id: "nav-contacts",
    target: '[data-tour="nav-contacts"]',
    title: "Manage Contacts",
    description: "View and organize your full list of contacts, manage their details, and toggle auto-send features.",
  },
  {
    id: "nav-calendar",
    target: '[data-tour="nav-calendar"]',
    title: "Birthday Calendar",
    description: "A beautiful visual timeline of all upcoming celebrations throughout the year.",
  },
  {
    id: "nav-history",
    target: '[data-tour="nav-history"]',
    title: "Message History",
    description: "Keep track of all the wishes you've sent. Review your past messages and special moments.",
  },
  {
    id: "nav-gallery",
    target: '[data-tour="nav-gallery"]',
    title: "Photo Gallery",
    description: "Store and browse through cherished photos you've shared with your loved ones.",
  },
  {
    id: "nav-profile",
    target: '[data-tour="nav-profile"]',
    title: "Your Profile",
    description: "Manage your account settings, notification preferences, and customize your app experience.",
  },
];

export function OnboardingTour({
  onComplete,
  forceShow = false
}: {
  onComplete?: () => void;
  forceShow?: boolean;
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  const updateTargetRect = useCallback(() => {
    const step = steps[currentStep];
    const element = document.querySelector(step.target);
    if (element) {
      setTargetRect(element.getBoundingClientRect());
    } else {
      setTargetRect(null);
    }
  }, [currentStep]);

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem("hasSeenOnboarding");
    if (!hasSeenOnboarding || forceShow) {
      setIsVisible(true);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [forceShow]);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    if (isVisible) {
      updateTargetRect();
      window.addEventListener("resize", updateTargetRect);
      window.addEventListener("scroll", updateTargetRect);

      // Poll for position changes (handles layout shifts, animations, etc.)
      intervalId = setInterval(updateTargetRect, 100);
    }

    return () => {
      window.removeEventListener("resize", updateTargetRect);
      window.removeEventListener("scroll", updateTargetRect);
      if (intervalId) clearInterval(intervalId);
    };
  }, [isVisible, updateTargetRect]);

  useEffect(() => {
    if (isVisible) {
      updateTargetRect();
      const step = steps[currentStep];
      const element = document.querySelector(step.target);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [currentStep, isVisible, updateTargetRect]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleComplete = () => {
    setIsVisible(false);
    localStorage.setItem("hasSeenOnboarding", "true");
    document.body.style.overflow = "unset";
    onComplete?.();
  };

  if (!isVisible || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] pointer-events-none">
      {/* Background with Spotlight */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          clipPath: targetRect
            ? `polygon(0% 0%, 0% 100%, ${targetRect.left - 12}px 100%, ${targetRect.left - 12}px ${targetRect.top - 12}px, ${targetRect.right + 12}px ${targetRect.top - 12}px, ${targetRect.right + 12}px ${targetRect.bottom + 12}px, ${targetRect.left - 12}px ${targetRect.bottom + 12}px, ${targetRect.left - 12}px 100%, 100% 100%, 100% 0%)`
            : "polygon(0% 0%, 0% 100%, 100% 100%, 100% 0%)"
        }}
        transition={{
          clipPath: { type: "spring", stiffness: 300, damping: 30 },
          opacity: { duration: 0.3 }
        }}
        className="absolute inset-0 bg-black/80"
      />

      {/* Interactive elements */}
      <div className="absolute inset-0 pointer-events-auto">
        <AnimatePresence mode="wait">
          {targetRect && (
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="absolute z-[101] w-[300px] md:w-[340px]"
              style={{
                left: Math.min(Math.max(16, targetRect.left + targetRect.width / 2 - 170), window.innerWidth - 356),
                top: targetRect.top > window.innerHeight / 2
                  ? targetRect.top - 240 // Increased offset to avoid occlusion
                  : targetRect.bottom + 24
              }}
            >
              <div className="p-6 rounded-2xl bg-zinc-900 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest">
                    Step {currentStep + 1} of {steps.length}
                  </span>
                  <button
                    onClick={handleComplete}
                    className="p-1 rounded-full hover:bg-white/5 text-zinc-500 hover:text-white transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="text-lg font-serif text-white mb-2">{steps[currentStep].title}</h3>
                <p className="text-sm text-zinc-400 font-light leading-relaxed mb-6">
                  {steps[currentStep].description}
                </p>

                <div className="flex items-center justify-between gap-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleComplete}
                    className="text-zinc-500 hover:text-white"
                  >
                    Skip Tour
                  </Button>
                  <div className="flex items-center gap-2">
                    {currentStep > 0 && (
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={handlePrev}
                        className="h-8 w-8 rounded-full border-white/10"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={handleNext}
                      className="rounded-full px-4 bg-indigo-500 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 h-8"
                    >
                      {currentStep === steps.length - 1 ? "Get Started" : "Next"}
                      {currentStep < steps.length - 1 && <ChevronRight className="h-3.5 w-3.5 ml-1" />}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Tooltip Arrow */}
              <div
                className={cn(
                  "absolute left-1/2 -translate-x-1/2 w-4 h-4 bg-zinc-900 border-white/10 rotate-45",
                  targetRect && targetRect.top > window.innerHeight / 2
                    ? "bottom-[-8px] border-b border-r"
                    : "top-[-8px] border-t border-l"
                )}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>,
    document.body
  );
}

