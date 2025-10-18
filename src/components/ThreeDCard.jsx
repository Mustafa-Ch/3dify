"use client";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Download } from "lucide-react";

export default function ThreeDCard({ src, big }) {
    const size = big ? 420 : 260;

    useEffect(() => {
        const scriptId = "model-viewer-script";
        if (!document.getElementById(scriptId)) {
            const script = document.createElement("script");
            script.id = scriptId;
            script.type = "module";
            script.src = "https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js";
            document.head.appendChild(script);
        }
    }, []);

    // ✅ Download 3D Model function
    const handleDownload = async () => {
        try {
            if (!src) {
                alert("No model available to download.");
                return;
            }

            const response = await fetch(src);
            if (!response.ok) throw new Error("Failed to download file.");

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = "3d-model.glb"; // Default name
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            console.log("✅ 3D model downloaded successfully!");
        } catch (error) {
            console.error("🔥 Download error:", error);
            alert("Failed to download 3D model.");
        }
    };

    return (
        <motion.div
            className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-black/20"
            style={{ width: size, height: size }}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            {src ? (
                <>
                    {/* ✅ 3D Model Viewer */}
                    <model-viewer
                        src={src}
                        alt="3D Model"
                        auto-rotate
                        camera-controls
                        shadow-intensity="1"
                        style={{
                            width: "100%",
                            height: "100%",
                            background: "transparent",
                        }}
                    />

                    {/* 💾 Download Button */}
                    <button
                        onClick={handleDownload}
                        className="absolute bottom-3 right-3 bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-lg text-sm flex items-center gap-1 transition-all shadow-md"
                    >
                        <Download size={16} />
                        Download
                    </button>
                </>
            ) : (
                <p className="text-center text-gray-400 text-sm mt-20">
                    No model available
                </p>
            )}
        </motion.div>
    );
}
