// HeroSection.jsx
"use client";
import { useRef } from "react";
import { motion , useInView } from "framer-motion";
import { ImageIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function HeroSection() {
    const navigate = useNavigate();
    const headingRef = useRef(null);
    const contentRef = useRef(null);
    const headingInView = useInView(headingRef, { once: false, margin: "-100px" });
    const contentInView = useInView(contentRef, { once: false, margin: "-100px" });
console.log(motion)
    const particles = Array.from({ length: 12 });

    return (
        <section className="relative flex flex-col items-center justify-start min-h-[80vh] pt-20 pb-20 lg:pt-30 lg:pb-30 px-4 sm:px-6 lg:px-8 gap-10 overflow-hidden">
            {/* Background Circle */}
            <motion.div
                className="absolute top-1/2 left-1/2 w-[500px] h-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/20 z-0 border-2 border-white/40"
                animate={{
                    scale: [1, 1.1, 1],
                    rotate: [0, 15, -15, 0],
                    opacity: [0.8, 1, 0.8],
                }}
                transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
            >
                <motion.div
                    className="absolute inset-0 rounded-full border-2 border-white/60"
                    animate={{
                        scale: [1, 1.25, 1],
                        opacity: [1, 0.2, 1],
                    }}
                    transition={{
                        repeat: Infinity,
                        duration: 4,
                        ease: "easeInOut",
                    }}
                />
            </motion.div>

            {/* Floating Particles */}
            {particles.map((_, idx) => (
                <motion.div
                    key={idx}
                    className="absolute w-3 h-3 bg-indigo-400 rounded-full opacity-70"
                    style={{
                        top: `${Math.random() * 100}%`,
                        left: `${Math.random() * 100}%`,
                    }}
                    animate={{
                        x: [0, 30, -30, 0],
                        y: [0, -20, 20, 0],
                        opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                        repeat: Infinity,
                        duration: 5 + Math.random() * 5,
                        ease: "easeInOut",
                        delay: idx * 0.2,
                    }}
                />
            ))}

            {/* Foreground Content */}
            <motion.div className="relative flex flex-col items-center text-center gap-6 z-10">
                <motion.h1
                    ref={headingRef}
                    initial={{ y: -50, opacity: 0 }}
                    animate={headingInView ? { y: 0, opacity: 1 } : { y: -50, opacity: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="text-4xl sm:text-5xl font-extrabold leading-tight z-10"
                >
                    Convert images into{" "}
                    <span className="px-1.5 rounded-md bg-white/10">immersive 3D previews</span>{" "}
                    with AI
                </motion.h1>

                <motion.div
                    ref={contentRef}
                    initial={{ y: 50, opacity: 0 }}
                    animate={contentInView ? { y: 0, opacity: 1 } : { y: 50, opacity: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="flex flex-col items-center text-center gap-6 z-10"
                >
                    <p className="text-slate-200 max-w-md">
                        Upload any image to instantly visualize depth, perspective, and form in a
                        3D-style preview you can rotate and inspect.
                    </p>

                    {/* Upload Button */}
                    <motion.button
                        onClick={() => navigate("/upload")}
                        className="flex flex-col items-center justify-center gap-2 px-6 py-6 rounded-xl cursor-pointer shadow-lg ring-1 ring-white/20 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 hover:scale-105 hover:shadow-2xl"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <div className="relative">
                            <ImageIcon className="w-12 h-12 text-white/90" />
                            <motion.div
                                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white text-indigo-600 flex items-center justify-center text-base font-bold shadow-md"
                                animate={{ scale: [1, 1.4, 1], rotate: [0, 20, -20, 0] }}
                                transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                            >
                                +
                            </motion.div>
                        </div>
                        <span className="text-sm text-white/90 mt-1 font-semibold">Upload Images</span>
                    </motion.button>
                </motion.div>
            </motion.div>
        </section>
    );
}