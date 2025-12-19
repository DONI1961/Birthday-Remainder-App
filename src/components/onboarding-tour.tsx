"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { X, ChevronRight, ChevronLeft } from "lucide-react";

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
    if (isVisible) {
      updateTargetRect();
      window.addEventListener("resize", updateTargetRect);
      window.addEventListener("scroll", updateTargetRect);
    }
    return () => {
      window.removeEventListener("resize", updateTargetRect);
      window.removeEventListener("scroll", updateTargetRect);
    };
  }, [isVisible, updateTargetRect]);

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
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80"
        style={{
          clipPath: targetRect 
            ? `polygon(0% 0%, 0% 100%, ${targetRect.left - 8}px 100%, ${targetRect.left - 8}px ${targetRect.top - 8}px, ${targetRect.right + 8}px ${targetRect.top - 8}px, ${targetRect.right + 8}px ${targetRect.bottom + 8}px, ${targetRect.left - 8}px ${targetRect.bottom + 8}px, ${targetRect.left - 8}px 100%, 100% 100%, 100% 0%)`
            : "none"
        }}
      />

      {/* Interactive elements */}
      <div className="absolute inset-0 pointer-events-auto">
        <AnimatePresence mode="wait">
          {targetRect && (
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute z-[101] w-[280px] md:w-[320px]"
              style={{
                left: Math.min(Math.max(16, targetRect.left + targetRect.width / 2 - 160), window.innerWidth - 336),
                top: targetRect.top > window.innerHeight / 2 
                  ? targetRect.top - 200 
                  : targetRect.bottom + 24
              }}
            >
              <div className="p-5 rounded-2xl bg-zinc-900 border border-white/10 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between mb-3">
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
                  targetRect.top > window.innerHeight / 2 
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

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}
