"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ActionTooltipProps {
  content: string;
  children: React.ReactNode;
  className?: string;
}

export function ActionTooltip({ content, children, className }: ActionTooltipProps) {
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
          className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center text-[10px] text-zinc-500 hover:text-white transition-colors"
        >
          <HelpCircle className="h-2.5 w-2.5" />
        </button>
      </div>

      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 z-50 w-52 p-4 rounded-xl bg-zinc-900 border border-white/20 shadow-2xl backdrop-blur-xl pointer-events-auto"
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
