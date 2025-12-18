"use client";

import { motion } from "framer-motion";
import { PartyPopper } from "lucide-react";

export function NavigationLoader() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#02040a]/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className="relative"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <PartyPopper className="h-6 w-6 text-white" />
          </motion.div>
        </div>
        
        {/* Subtle pulse ring */}
        <motion.div
          animate={{ 
            scale: [1, 1.5],
            opacity: [0.3, 0]
          }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
          className="absolute inset-0 rounded-xl bg-indigo-500"
        />
      </motion.div>
    </div>
  );
}
