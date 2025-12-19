"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ActionTooltipProps {
  content: string;
  children: React.ReactNode;
  className?: string;
  side?: "top" | "bottom";
}

export function ActionTooltip({ 
  content, 
  children, 
  className,
  side = "top"
}: ActionTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsVisible(false);
      }
    };

    if (isVisible) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isVisible]);

  return (
    <div ref={containerRef} className={cn("relative inline-block", className)}>
      <div 
        onContextMenu={(e) => {
          e.preventDefault();
          setIsVisible(true);
        }}
        className="relative"
      >
        {children}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsVisible(!isVisible);
          }}
          className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center text-[10px] text-zinc-500 hover:text-white transition-all active:scale-90"
          type="button"
        >
          <HelpCircle className="h-2.5 w-2.5" />
        </button>
      </div>

      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: side === "top" ? 10 : -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: side === "top" ? 10 : -10 }}
            className={cn(
              "absolute left-1/2 -translate-x-1/2 z-50 w-48 p-3 rounded-xl bg-zinc-900 border border-white/10 shadow-2xl backdrop-blur-xl pointer-events-auto",
              side === "top" ? "bottom-full mb-3" : "top-full mt-3"
            )}
          >
            <p className="text-[11px] text-zinc-300 font-light leading-relaxed">
              {content}
            </p>
            <div 
              className={cn(
                "absolute left-1/2 -translate-x-1/2 w-2 h-2 bg-zinc-900 border border-white/10 rotate-45",
                side === "top" ? "top-full -mt-1 border-t-0 border-l-0" : "bottom-full -mb-1 border-b-0 border-r-0"
              )} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
