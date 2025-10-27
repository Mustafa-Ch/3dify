import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Download } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import '@google/model-viewer';

export default function ViewerPage() {
    let { state } = useLocation();
    const navigate = useNavigate();

    if (!state) {
        const savedData = localStorage.getItem('viewerData');
        if (savedData) {
            state = JSON.parse(savedData);
        }
    }

    const { glbUrls, fileName, uploadStates } = state || {};
    const [modelStates, setModelStates] = useState([]);

    useEffect(() => {
        if (glbUrls) {
            const urls = Array.isArray(glbUrls) ? glbUrls : [glbUrls];
            setModelStates(urls.map(url => ({
                src: url,
                isLoading: true,
                error: null,
            })));
        }
    }, [glbUrls]);

    if (!glbUrls || !fileName) {
        return (
            <div className="min-h-screen bg-[#0b0f19] text-white flex items-center justify-center">
                <p>No 3D model data available. Please go back and try again.</p>
            </div>
        );
    }

    const handleDownload = async (url, index) => {
        try {
            const proxyUrl = `http://localhost:3000/api/v1/proxy-glb?url=${encodeURIComponent(url)}`;
            const response = await fetch(proxyUrl);

            if (!response.ok) throw new Error("Failed to fetch model.");

            const blob = await response.blob();
            const downloadUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = `${fileName.split(".")[0]}_model_${index + 1}.glb`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(downloadUrl);
        } catch (err) {
            console.error("Download error:", err);
            alert("Failed to download model. Check console for details.");
        }
    };


    const handleModelLoad = (index) => {
        setModelStates(prev => prev.map((s, i) => i === index ? { ...s, isLoading: false, error: null } : s));
    };

    const handleModelError = (index) => {
        setModelStates(prev => prev.map((s, i) => i === index ? { ...s, isLoading: false, error: "Model failed to load. Check console or try again later." } : s));
    };

    const renderModelViewer = (src, index) => {
        const actualSrc = typeof src === "object" && src?.src ? src.src : src;
        const proxySrc = `http://localhost:3000/api/v1/proxy-glb?url=${encodeURIComponent(actualSrc)}`;
        const modelRef = useRef(null);

        useEffect(() => {
            if (modelRef.current) {
                const loadHandler = () => handleModelLoad(index);
                const errorHandler = () => handleModelError(index);
                modelRef.current.addEventListener("load", loadHandler);
                modelRef.current.addEventListener("error", errorHandler);
                return () => {
                    if (modelRef.current) {
                        modelRef.current.removeEventListener("load", loadHandler);
                        modelRef.current.removeEventListener("error", errorHandler);
                    }
                };
            }
        }, [index]);

        return (
            <>
                <model-viewer
                    ref={modelRef}
                    src={proxySrc}
                    alt={`3D Model ${index + 1}`}
                    auto-rotate
                    camera-controls
                    shadow-intensity="1"
                    crossorigin="anonymous"
                    style={{ width: "100%", height: "500px", backgroundColor: "#f0f0f0" }}
                ></model-viewer>
                {modelStates[index]?.error && <p className="text-red-400 text-center mt-2">{modelStates[index].error}</p>}
            </>
        );
    };

    return (
        <div className="min-h-screen bg-[#0b0f19] text-white flex flex-col relative overflow-hidden">
            <div className="absolute top-1/3 -left-32 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-blue-500/30 via-purple-600/20 to-transparent blur-3xl"></div>
            <div className="absolute -top-32 right-0 w-[500px] h-[500px] rounded-full bg-gradient-to-bl from-purple-500/30 via-blue-400/20 to-transparent blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-[500px] h-[600px] rounded-full bg-gradient-to-tr from-indigo-500/20 via-cyan-400/10 to-transparent blur-2xl"></div>
            <header className="relative z-10 border-b border-white/10 backdrop-blur-sm bg-white/5">
                <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                    <button
                        onClick={() => navigate("/upload", { state: { uploadStates } })}
                        className="flex items-center gap-2 text-white hover:text-indigo-400 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-medium">Back to Upload</span>
                    </button>
                    <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                        3D Model Viewer
                    </h1>
                </div>
            </header>
            <div className="container mx-auto px-6 py-8 relative z-10 flex flex-col items-center gap-6">
                {Array.isArray(glbUrls) ? (
                    glbUrls.map((url, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.2 }}
                            className="w-full max-w-4xl bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-6"
                        >
                            <h2 className="text-lg font-semibold text-white mb-4">
                                Model #{index + 1} for {fileName}
                            </h2>
                            {renderModelViewer(modelStates[index]?.src || url, index)}
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleDownload(url, index)}
                                className="mt-4 px-4 py-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-lg text-sm font-medium shadow-lg flex items-center gap-2"
                            >
                                <Download className="w-4 h-4" />
                                Download Model #{index + 1}
                            </motion.button>
                        </motion.div>
                    ))
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="w-full max-w-4xl bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-6"
                    >
                        <h2 className="text-lg font-semibold text-white mb-4">Model for {fileName}</h2>
                        {renderModelViewer(modelStates[0]?.src || glbUrls, 0)}
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleDownload(glbUrls, 0)}
                            className="mt-4 px-4 py-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-lg text-sm font-medium shadow-lg flex items-center gap-2"
                        >
                            <Download className="w-4 h-4" />
                            Download Model
                        </motion.button>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
