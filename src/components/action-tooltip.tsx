"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface ActionTooltipProps {
  content: string;
  children: React.ReactNode;
  className?: string;
}

export function ActionTooltip({ content, children, className }: ActionTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div 
      className={cn("relative inline-block", className)}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}

      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 z-50 w-52 p-4 rounded-xl bg-zinc-900 border border-white/20 shadow-2xl backdrop-blur-xl pointer-events-none"
          >
            <p className="text-xs text-zinc-100 font-normal leading-relaxed text-center">
              {content}
            </p>
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-zinc-900 border-b border-r border-white/10 rotate-45 -mt-1" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
