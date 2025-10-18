"use client";
import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { ImageIcon, Send, RotateCw, X } from "lucide-react";
import ThreeDCard from "./ThreeDCard";

export default function HeroSection({ setShowDetail, fileRef, clearUpload }) {
    const headingRef = useRef(null);
    const contentRef = useRef(null);
    const [uploadedSrc, setUploadedSrc] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [progress, setProgress] = useState(0);
    const [uploading, setUploading] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [glbUrl, setGlbUrl] = useState(null);

    const headingInView = useInView(headingRef, { once: false, margin: "-100px" });
    const contentInView = useInView(contentRef, { once: false, margin: "-100px" });

    const particles = Array.from({ length: 12 });

    // ✅ Handle File Upload + Polling for 3D model
    const handleFile = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        console.log("📤 File selected:", file.name);

        const formData = new FormData();
        formData.append("image", file);
        setUploading(true);
        setProgress(10);

        try {
            console.log("🚀 Uploading image to server...");
            const uploadRes = await fetch("https://3dify-production.up.railway.app/api/v1/rodin/upload", {
                method: "POST",
                body: formData,
            });

            const uploadData = await uploadRes.json();
            console.log("✅ Upload response received:", uploadData);

            if (!uploadData.task?.task_uuid) {
                console.error("❌ Upload failed — No task_uuid found in response:", uploadData);
                alert("❌ Upload failed — no task_uuid received.");
                setUploading(false);
                return;
            }

            const uuid = uploadData.task.task_uuid;
            console.log("🆔 Task UUID:", uuid);

            setUploadedSrc(URL.createObjectURL(file));
            setProgress(30);
            setProcessing(true);
            setUploading(false);

            let attempt = 0;
            const maxAttempts = 120;

            console.log("⏳ Starting polling to check for GLB file...");

            while (attempt < maxAttempts) {
                attempt++;
                setProgress((prev) => Math.min(prev + 3, 95));

                console.log(`🔁 Polling attempt ${attempt}/${maxAttempts}`);

                const dlRes = await fetch("https://3dify-production.up.railway.app/api/v1/rodin/download", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ task_uuid: uuid }),
                });

                const dlData = await dlRes.json();
                console.log(`📦 Poll response (Attempt ${attempt}):`, dlData);

                let files = [];
                if (dlData?.task?.result?.list) files = dlData.task.result.list;
                else if (dlData?.result?.list) files = dlData.result.list;

                const hasGlb = files.some((f) => f?.url?.includes(".glb"));
                if (hasGlb) {
                    const glbFile = files.find((f) => f?.url?.includes(".glb"));
                    console.log("🎉 GLB file found:", glbFile?.url);

                    setProgress(100);
                    setGlbUrl(glbFile?.url);
                    setProcessing(false);
                    console.log("✅ GLB URL set successfully:", glbFile?.url);
                    return;
                }

                console.log("⚙️ No GLB yet, waiting 3 seconds before next check...");
                await new Promise((r) => setTimeout(r, 3000));
            }

            console.warn("⏰ Model generation timed out after all attempts.");
            alert("❌ Model generation timed out.");
            setProcessing(false);
        } catch (error) {
            console.error("🔥 Upload/Download error:", error);
            alert("An error occurred during upload/download process.");
            setUploading(false);
            setProcessing(false);
        }
    };

    const handleView3D = () => {
        console.log("👁️ View 3D clicked.");
        if (glbUrl) {
            console.log("🟢 Opening 3D modal with URL:", glbUrl);
            setShowModal(true);
        } else {
            console.warn("⚠️ No GLB available yet. Waiting for model generation.");
            alert("Please wait until the 3D model is generated.");
        }
    };

    const handleClear = () => {
        console.log("🧹 Clearing all data...");
        clearUpload();
        setUploadedSrc(null);
        setShowModal(false);
        setShowDetail(false);
        setProgress(0);
        setUploading(false);
        setProcessing(false);
        setGlbUrl(null);
        console.log("✅ Cleared all states successfully.");
    };

    return (
        <section className="relative flex flex-col items-center justify-start min-h-[80vh] pt-20 pb-20 lg:pt-30 lg:pb-30 px-4 sm:px-6 lg:px-8 gap-10 overflow-hidden">

            {/* Background Circle with Slower Blinking White Border */}
            <motion.div
                className="absolute top-1/2 left-1/2 w-[500px] h-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/20 z-0 border-2 border-white/40"
                animate={{
                    scale: [1, 1.1, 1],
                    rotate: [0, 15, -15, 0],
                    opacity: [0.8, 1, 0.8],
                }}
                transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
            >
                {/* ⚪ White Blinking Ring Animation (Slower) */}
                <motion.div
                    className="absolute inset-0 rounded-full border-2 border-white/60"
                    animate={{
                        scale: [1, 1.25, 1],
                        opacity: [1, 0.2, 1],
                    }}
                    transition={{
                        repeat: Infinity,
                        duration: 4, // slower blinking
                        ease: "easeInOut",
                    }}
                />
            </motion.div>

            {/* Floating particles */}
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
                    <motion.label
                        className={`relative flex flex-col items-center justify-center gap-2 px-6 py-6 rounded-xl cursor-pointer shadow-lg ring-1 ring-white/20 transition-all ${uploading
                            ? "border-4 border-indigo-400 animate-pulse bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600"
                            : "bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 hover:scale-105 hover:shadow-2xl"
                            }`}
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
                        <span className="text-sm text-white/90 mt-1 font-semibold">
                            {uploading ? "Uploading..." : "Upload Image"}
                        </span>
                        <input
                            ref={fileRef}
                            onChange={handleFile}
                            type="file"
                            accept="image/*"
                            className="hidden"
                        />
                    </motion.label>

                    {/* Progress bar */}
                    {(uploading || processing) && (
                        <div className="w-64 h-2 bg-white/20 rounded-full overflow-hidden mt-4">
                            <motion.div
                                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 0.3, ease: "easeOut" }}
                            />
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-4 mt-4">
                        <motion.button
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleView3D}
                            className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm shadow-lg ring-1 font-medium transition-all ${glbUrl
                                ? "bg-indigo-600 hover:bg-indigo-500 text-white ring-indigo-500/30"
                                : "bg-gray-500/40 text-gray-300 cursor-not-allowed"
                                }`}
                            disabled={!glbUrl}
                        >
                            <Send size={16} /> View 3D
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleClear}
                            className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-sm shadow-lg ring-1 ring-white/20 text-white font-medium transition-all flex items-center gap-2"
                        >
                            <RotateCw size={16} /> Clear
                        </motion.button>
                    </div>
                </motion.div>
            </motion.div>

            {/* ✅ 3D Model Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            className="relative bg-white/10 border border-white/20 rounded-2xl p-6 shadow-2xl"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                        >
                            <button
                                onClick={() => {
                                    console.log("❎ Closing 3D modal.");
                                    setShowModal(false);
                                }}
                                className="absolute top-3 right-3 text-white/80 hover:text-white"
                            >
                                <X size={20} />
                            </button>

                            {/* ✅ Real 3D Model Viewer */}
                            <ThreeDCard
                                src={`https://3dify-production.up.railway.app/api/v1/proxy-glb?url=${encodeURIComponent(glbUrl)}`}
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}
