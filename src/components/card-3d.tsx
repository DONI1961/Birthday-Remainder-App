"use client";

import { useRef, useState, type ReactNode, type MouseEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";

interface Card3DProps {
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  glareEnabled?: boolean;
  tiltAmount?: number;
  onClick?: () => void;
}

export function Card3D({
  children,
  className,
  containerClassName,
  glareEnabled = true,
    tiltAmount = 10,
  onClick,
}: Card3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [tiltAmount, -tiltAmount]), {
    stiffness: 300,
    damping: 30,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-tiltAmount, tiltAmount]), {
    stiffness: 300,
    damping: 30,
  });

  const glareX = useTransform(x, [-0.5, 0.5], [0, 100]);
  const glareY = useTransform(y, [-0.5, 0.5], [0, 100]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const mouseX = (e.clientX - centerX) / rect.width;
    const mouseY = (e.clientY - centerY) / rect.height;
    x.set(mouseX);
    y.set(mouseY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className={cn("relative", containerClassName)}
      style={{ perspective: 1000 }}
    >
        <motion.div
          ref={cardRef}
          className={cn(
            "relative bg-card text-card-foreground rounded-xl border shadow-lg transition-shadow duration-300",
            isHovered && "shadow-2xl shadow-primary/20",
            className
          )}
          style={{
            rotateX,
            rotateY,
            transformStyle: "preserve-3d",
          }}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={handleMouseLeave}
          onClick={onClick}
          whileTap={{ scale: 0.98 }}
        >
          {children}
  
          {glareEnabled && isHovered && (
            <motion.div
              className="pointer-events-none absolute inset-0 rounded-xl overflow-hidden"
              style={{
                background: `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.25) 0%, transparent 50%)`,
              }}
            />
          )}
  
          <motion.div
            className="absolute -inset-px rounded-xl pointer-events-none"
          style={{
            background: isHovered
              ? "linear-gradient(135deg, rgba(251,113,133,0.3) 0%, rgba(167,139,250,0.3) 50%, rgba(251,191,36,0.3) 100%)"
              : "transparent",
            opacity: isHovered ? 1 : 0,
            transition: "opacity 0.3s ease",
            maskImage: "linear-gradient(black, black), linear-gradient(black, black)",
            maskSize: "100% 100%, 100% 100%",
            maskPosition: "0 0, 0 0",
            maskComposite: "exclude",
            WebkitMaskComposite: "xor",
            padding: "1px",
          }}
        />
      </motion.div>
    </motion.div>
  );
}

interface FloatingCard3DProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function FloatingCard3D({ children, className, delay = 0 }: FloatingCard3DProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: 15 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{
        delay,
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
      style={{ perspective: 1000 }}
    >
      {children}
    </motion.div>
  );
}
