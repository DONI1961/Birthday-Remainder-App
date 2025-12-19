"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { SnowfallBackground } from "./snowfall-background";

export function ImmersiveBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [particles, setParticles] = useState<{ left: string; top: string; z: string; duration: number; delay: number }[]>([]);

  useEffect(() => {
    setMounted(true);
    // Increased particle count for stars
    const newParticles = Array.from({ length: 80 }).map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      z: `${-20 - Math.random() * 200}px`,
      duration: 2 + Math.random() * 6,
      delay: Math.random() * 5,
    }));
    setParticles(newParticles);

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const { clientX, clientY } = e;
      const x = (clientX / window.innerWidth - 0.5) * 15;
      const y = (clientY / window.innerHeight - 0.5) * 15;
      containerRef.current.style.setProperty("--mouse-x", `${x}deg`);
      containerRef.current.style.setProperty("--mouse-y", `${y}deg`);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  if (!mounted) return <div className="fixed inset-0 -z-10 bg-[#02040a]" />;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 -z-10 overflow-hidden"
      style={{ perspective: "1200px" }}
    >
      <div
        className="absolute inset-0 transition-transform duration-500 ease-out"
        style={{
          transform: "rotateX(var(--mouse-y, 0deg)) rotateY(var(--mouse-x, 0deg))",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Deep space base */}
        <div className="absolute inset-0 bg-[#02040a]" />

        {/* Galactic dust and nebula clouds */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(124,58,237,0.15)_0%,transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(219,39,119,0.12)_0%,transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(30,58,138,0.2)_0%,transparent_70%)]" />

        {/* Purple nebula orb */}
        <motion.div
          className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] rounded-full opacity-30 blur-[120px]"
          style={{
            background: "radial-gradient(circle, rgba(139,92,246,0.6) 0%, rgba(139,92,246,0) 70%)",
            transform: "translateZ(-150px)",
          }}
          animate={{
            x: [0, 40, 0],
            y: [0, 30, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Deep blue deep space orb */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] rounded-full opacity-10 blur-[150px]"
          style={{
            background: "radial-gradient(circle, rgba(30,58,138,0.5) 0%, rgba(30,58,138,0) 70%)",
            transform: "translateZ(-100px)",
          }}
          animate={{
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Floating stars (particles) */}
        {particles.map((p, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: i % 10 === 0 ? "2px" : "1px",
              height: i % 10 === 0 ? "2px" : "1px",
              transform: `translateZ(${p.z})`,
              background: i % 20 === 0
                ? "#fff7ed" // Warm star
                : i % 15 === 0
                  ? "#bae6fd" // Blue star
                  : "#ffffff", // White star
              boxShadow: i % 10 === 0
                ? "0 0 8px 1px rgba(255,255,255,0.4)"
                : "none",
            }}
            animate={{
              opacity: [0.2, 0.8, 0.2],
              scale: i % 5 === 0 ? [1, 1.2, 1] : [1, 1, 1],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "easeInOut",
            }}
          />
        ))}

        {/* Space dust/noise overlay */}
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

        {/* Final space vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,4,10,0.6)_100%)]" />

        {/* Festive overlay */}
        <SnowfallBackground />
      </div>
    </div>
  );
}
