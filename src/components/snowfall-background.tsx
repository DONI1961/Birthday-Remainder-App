"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Snowflake {
    id: number;
    left: string;
    size: number;
    duration: number;
    delay: number;
    drift: number;
    opacity: number;
}

export function SnowfallBackground() {
    const [snowflakes, setSnowflakes] = useState<Snowflake[]>([]);

    useEffect(() => {
        // Generate snowflakes on mount
        const count = 50;
        const newSnowflakes = Array.from({ length: count }).map((_, i) => ({
            id: i,
            left: `${Math.random() * 100}%`,
            size: 2 + Math.random() * 4,
            duration: 10 + Math.random() * 20,
            delay: Math.random() * -20, // Negative delay to start mid-animation
            drift: Math.random() * 40 - 20, // Random side-to-side drift
            opacity: 0.3 + Math.random() * 0.4,
        }));
        setSnowflakes(newSnowflakes);
    }, []);

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
            {snowflakes.map((snowflake) => (
                <motion.div
                    key={snowflake.id}
                    initial={{ top: "-10px", opacity: 0 }}
                    animate={{
                        top: "110%",
                        opacity: [0, snowflake.opacity, snowflake.opacity, 0],
                        x: [0, snowflake.drift, 0, -snowflake.drift, 0],
                        rotate: [0, 180, 360],
                    }}
                    transition={{
                        top: {
                            duration: snowflake.duration,
                            repeat: Infinity,
                            ease: "linear",
                            delay: snowflake.delay,
                        },
                        opacity: {
                            duration: snowflake.duration,
                            repeat: Infinity,
                            ease: "linear",
                            delay: snowflake.delay,
                        },
                        x: {
                            duration: snowflake.duration / 2,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: snowflake.delay,
                        },
                        rotate: {
                            duration: snowflake.duration / 3,
                            repeat: Infinity,
                            ease: "linear",
                            delay: snowflake.delay,
                        },
                    }}
                    className="absolute rounded-full bg-white blur-[1px]"
                    style={{
                        left: snowflake.left,
                        width: snowflake.size,
                        height: snowflake.size,
                        boxShadow: "0 0 10px rgba(255, 255, 255, 0.4)",
                    }}
                />
            ))}
        </div>
    );
}
