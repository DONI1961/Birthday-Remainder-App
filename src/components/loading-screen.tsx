"use client";

import { motion } from "framer-motion";
import { PartyPopper, Sparkles } from "lucide-react";

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background overflow-hidden">
      {/* Background decorative elements */}
      <motion.div
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.2, 0.1],
          rotate: [0, 90, 180, 270, 360]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
className="absolute h-[400px] w-[400px] rounded-full bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-emerald-500/10 blur-[80px]"
/>

<div className="relative flex flex-col items-center">
<motion.div
initial={{ scale: 0, rotate: -20 }}
animate={{ scale: 1, rotate: 0 }}
transition={{ 
type: "spring",
stiffness: 260,
damping: 20,
delay: 0.1 
}}
className="relative"
>
<div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 via-indigo-600 to-emerald-500 shadow-xl shadow-indigo-500/30">
<PartyPopper className="h-8 w-8 text-white" />
</div>

<motion.div
animate={{ 
scale: [1, 1.2, 1],
opacity: [1, 0.5, 1],
rotate: [0, 15, -15, 0]
}}
transition={{ duration: 2, repeat: Infinity }}
className="absolute -top-3 -right-3 h-8 w-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20"
>
<Sparkles className="h-4 w-4 text-cyan-400" />
</motion.div>
</motion.div>

<motion.div
initial={{ opacity: 0, y: 20 }}
animate={{ opacity: 1, y: 0 }}
transition={{ delay: 0.4 }}
className="mt-6 text-center"
>
<h1 className="font-serif text-2xl font-bold tracking-tight mb-2">
<span className="bg-gradient-to-r from-cyan-600 via-indigo-600 to-emerald-600 bg-clip-text text-transparent">
Birthday Wishes
</span>
</h1>
<div className="flex items-center justify-center gap-1">
{[0, 1, 2].map((i) => (
<motion.div
key={i}
animate={{ 
scale: [1, 1.5, 1],
opacity: [0.3, 1, 0.3]
}}
transition={{ 
duration: 1, 
repeat: Infinity, 
delay: i * 0.2 
}}
className="h-1 w-1 rounded-full bg-indigo-500"
/>
))}
</div>
</motion.div>
</div>

<motion.div
initial={{ opacity: 0 }}
animate={{ opacity: 1 }}
transition={{ delay: 1 }}
className="absolute bottom-10 text-muted-foreground/40 text-[10px] font-medium tracking-[0.2em] uppercase"
>
Preparing your celebrations
</motion.div>

    </div>
  );
}
