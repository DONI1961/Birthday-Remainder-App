"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export function ImmersiveBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [particles, setParticles] = useState<{ left: string; top: string; z: string; duration: number; delay: number }[]>([]);

  useEffect(() => {
    setMounted(true);
    const newParticles = Array.from({ length: 30 }).map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      z: `${-50 - Math.random() * 100}px`,
      duration: 3 + Math.random() * 4,
      delay: Math.random() * 2,
    }));
    setParticles(newParticles);

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const { clientX, clientY } = e;
      const x = (clientX / window.innerWidth - 0.5) * 20;
      const y = (clientY / window.innerHeight - 0.5) * 20;
      containerRef.current.style.setProperty("--mouse-x", `${x}deg`);
      containerRef.current.style.setProperty("--mouse-y", `${y}deg`);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  if (!mounted) return <div className="fixed inset-0 -z-10 bg-[#0a0f1a]" />;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 -z-10 overflow-hidden"
      style={{ perspective: "1000px" }}
    >
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out"
        style={{
          transform: "rotateX(var(--mouse-y, 0deg)) rotateY(var(--mouse-x, 0deg))",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Deep ocean night base */}
        <div className="absolute inset-0 bg-[#0a0f1a]" />
        
        {/* Layered gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/60 via-slate-950 to-indigo-950/50" />
        <div className="absolute inset-0 bg-gradient-to-tl from-emerald-950/30 via-transparent to-sky-950/40" />
        
        {/* Cyan orb - top left */}
        <motion.div
          className="absolute -top-20 -left-20 w-[500px] h-[500px] rounded-full opacity-40 blur-[100px]"
          style={{
            background: "radial-gradient(circle, rgba(6,182,212,0.8) 0%, rgba(6,182,212,0) 70%)",
            transform: "translateZ(-100px)",
          }}
          animate={{
            x: [0, 80, 0],
            y: [0, 60, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Indigo orb - right */}
        <motion.div
          className="absolute top-1/3 -right-20 w-[450px] h-[450px] rounded-full opacity-35 blur-[100px]"
          style={{
            background: "radial-gradient(circle, rgba(99,102,241,0.8) 0%, rgba(99,102,241,0) 70%)",
            transform: "translateZ(-50px)",
          }}
          animate={{
            x: [0, -60, 0],
            y: [0, -80, 0],
            scale: [1, 1.3, 1],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Emerald/teal orb - bottom */}
        <motion.div
          className="absolute -bottom-20 left-1/4 w-[400px] h-[400px] rounded-full opacity-30 blur-[100px]"
          style={{
            background: "radial-gradient(circle, rgba(20,184,166,0.7) 0%, rgba(20,184,166,0) 70%)",
            transform: "translateZ(-150px)",
          }}
          animate={{
            x: [0, 50, 0],
            y: [0, -60, 0],
            scale: [1, 1.25, 1],
          }}
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Sky blue accent orb - center */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-15 blur-[120px]"
          style={{
            background: "radial-gradient(circle, rgba(56,189,248,0.6) 0%, rgba(56,189,248,0) 70%)",
            transform: "translateZ(-80px)",
          }}
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Floating particles */}
        {particles.map((p, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full"
            style={{
              left: p.left,
              top: p.top,
              transform: `translateZ(${p.z})`,
              background: i % 3 === 0 
                ? "rgba(6,182,212,0.6)" 
                : i % 3 === 1 
                  ? "rgba(99,102,241,0.6)" 
                  : "rgba(20,184,166,0.6)",
              boxShadow: i % 3 === 0 
                ? "0 0 10px rgba(6,182,212,0.4)" 
                : i % 3 === 1 
                  ? "0 0 10px rgba(99,102,241,0.4)" 
                  : "0 0 10px rgba(20,184,166,0.4)",
            }}
            animate={{
              y: [0, -40, 0],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeInOut",
            }}
          />
        ))}

        {/* Subtle grid pattern */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.04]" style={{ transform: "translateZ(-200px)" }}>
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(6,182,212,0.5)" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>

        {/* Vignette effect */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(10,15,26,0.4)_100%)]" />
      </div>
    </div>
  );
}
