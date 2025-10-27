import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, CheckCircle, AlertCircle, X, Trash2, ArrowLeft, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function UploadPage() {
    const navigate = useNavigate();
    const [files, setFiles] = useState([]);
    const [uploadStates, setUploadStates] = useState({});
    const [isDragging, setIsDragging] = useState(false);
    const [cancelledTasks, setCancelledTasks] = useState(new Set());
    const [retrying, setRetrying] = useState(new Set());
    const [filter, setFilter] = useState("all");
    const fileInputRef = useRef(null);

    useEffect(() => {
        const saved = localStorage.getItem("uploadStates");
        if (saved) {
            const parsed = JSON.parse(saved);
            const cleanedStates = Object.fromEntries(
                Object.entries(parsed).map(([fileName, state]) => {
                    if (state.glbUrl) {
                        return [fileName, { ...state, processing: false, task_uuid: null }];
                    }
                    return [fileName, state];
                })
            );
            setUploadStates(cleanedStates);

            const reconstructedFiles = [];
            Object.entries(cleanedStates).forEach(([fileName, state]) => {
                if (state.preview) {
                    const parts = state.preview.split(",");
                    const mimeMatch = parts[0].match(/:(.*?);/);
                    const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
                    const bstr = atob(parts[1]);
                    let n = bstr.length;
                    const u8arr = new Uint8Array(n);
                    while (n--) {
                        u8arr[n] = bstr.charCodeAt(n);
                    }
                    const reconstructedFile = new File([u8arr], fileName, { type: mime });
                    reconstructedFiles.push(reconstructedFile);
                }
            });
            setFiles(reconstructedFiles);

            Object.entries(cleanedStates).forEach(([fileName, state]) => {
                if (state.processing && state.task_uuid && !state.glbUrl && !cancelledTasks.has(fileName)) {
                    pollForStatus(state.task_uuid, fileName);
                }
            });
        }
    }, []);

    useEffect(() => {
        localStorage.setItem("uploadStates", JSON.stringify(uploadStates));
    }, [uploadStates]);

    const handleFiles = async (e) => {
        const selectedFiles = Array.from(e.target?.files || e.dataTransfer?.files || []).filter((file) =>
            ["image/png", "image/jpeg"].includes(file.type)
        );
        if (selectedFiles.length === 0) {
            alert("Please select PNG or JPEG files only.");
            setIsDragging(false);
            return;
        }
        setFiles((prev) => [...prev, ...selectedFiles]);

        const initialStates = selectedFiles.reduce(
            (acc, file) => ({
                ...acc,
                [file.name]: {
                    progress: 0,
                    uploading: false,
                    processing: false,
                    glbUrl: null,
                    error: null,
                    task_uuid: null,
                    retryCount: 0,
                    size: file.size,
                    preview: null,
                },
            }),
            {}
        );
        setUploadStates((prev) => {
            const newStates = { ...prev, ...initialStates };
            console.log("Updated uploadStates:", JSON.stringify(newStates, null, 2));
            return newStates;
        });

        selectedFiles.forEach((file) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setUploadStates((prev) => ({
                    ...prev,
                    [file.name]: { ...prev[file.name], preview: reader.result },
                }));
            };
            reader.readAsDataURL(file);
        });

        const formData = new FormData();
        selectedFiles.forEach((file) => {
            formData.append("images", file);
        });

        try {
            setUploadStates((prev) => {
                const newStates = { ...prev };
                selectedFiles.forEach((file) => {
                    newStates[file.name] = { ...newStates[file.name], uploading: true, progress: 10 };
                });
                return newStates;
            });

            const uploadRes = await fetch("http://localhost:3000/api/v1/rodin/upload", {
                method: "POST",
                body: formData,
            });

            if (!uploadRes.ok) {
                const text = await uploadRes.text();
                throw new Error(`Upload failed: ${text}`);
            }

            const uploadData = await uploadRes.json();

            if (uploadData.successful) {
                uploadData.successful.forEach(({ task }) => {
                    const fileName = selectedFiles.find((f) => f.name === task.originalname)?.name || task.originalname;
                    setUploadStates((prev) => ({
                        ...prev,
                        [fileName]: {
                            ...prev[fileName],
                            uploading: false,
                            processing: true,
                            progress: 30,
                            task_uuid: task.task_uuid,
                        },
                    }));
                    pollForStatus(task.task_uuid, fileName);
                });
            }

            if (uploadData.failed) {
                uploadData.failed.forEach(({ originalname, details }) => {
                    const fileName = selectedFiles.find((f) => f.name === originalname)?.name || originalname;
                    setUploadStates((prev) => ({
                        ...prev,
                        [fileName]: {
                            ...prev[fileName],
                            uploading: false,
                            processing: false,
                            error: `Upload failed: ${details}`,
                        },
                    }));
                });
            }
        } catch (error) {
            selectedFiles.forEach((file) => {
                setUploadStates((prev) => ({
                    ...prev,
                    [file.name]: {
                        ...prev[file.name],
                        uploading: false,
                        processing: false,
                        error: `Upload failed: ${error.message}`,
                    },
                }));
            });
        }

        setIsDragging(false);
    };

    const retryUpload = async (fileName, retryCount = 0) => {
        if (retrying.has(fileName) || retryCount >= 3) return;
        setRetrying((prev) => new Set([...prev, fileName]));

        let file = files.find((f) => f.name === fileName);
        if (!file) {
            const state = uploadStates[fileName];
            if (state && state.preview) {
                const parts = state.preview.split(",");
                const mimeMatch = parts[0].match(/:(.*?);/);
                const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
                const bstr = atob(parts[1]);
                let n = bstr.length;
                const u8arr = new Uint8Array(n);
                while (n--) {
                    u8arr[n] = bstr.charCodeAt(n);
                }
                file = new File([u8arr], fileName, { type: mime });
                setFiles((prev) => [...prev, file]);
            } else {
                setUploadStates((prev) => ({
                    ...prev,
                    [fileName]: {
                        ...prev[fileName],
                        error: "Cannot retry: File data not available. Please re-upload.",
                    },
                }));
                setRetrying((prev) => {
                    const newSet = new Set(prev);
                    newSet.delete(fileName);
                    return newSet;
                });
                return;
            }
        }

        setUploadStates((prev) => ({
            ...prev,
            [fileName]: {
                ...prev[fileName],
                uploading: true,
                processing: false,
                error: null,
                progress: 10,
                retryCount: retryCount + 1,
            },
        }));

        const formData = new FormData();
        formData.append("images", file);

        try {
            const uploadRes = await fetch("http://localhost:3000/api/v1/rodin/upload", {
                method: "POST",
                body: formData,
            });

            if (!uploadRes.ok) {
                const text = await uploadRes.text();
                throw new Error(`Upload failed: ${text}`);
            }

            const uploadData = await uploadRes.json();

            if (uploadData.successful && uploadData.successful[0]) {
                const { task } = uploadData.successful[0];
                setUploadStates((prev) => ({
                    ...prev,
                    [fileName]: {
                        ...prev[fileName],
                        uploading: false,
                        processing: true,
                        progress: 30,
                        task_uuid: task.task_uuid,
                        error: null,
                    },
                }));
                pollForStatus(task.task_uuid, fileName);
            } else {
                throw new Error("Retry upload failed");
            }
        } catch (error) {
            setUploadStates((prev) => ({
                ...prev,
                [fileName]: {
                    ...prev[fileName],
                    uploading: false,
                    processing: false,
                    error: `Retry ${retryCount + 1} failed: ${error.message}`,
                },
            }));
            if (retryCount < 2) {
                setTimeout(() => retryUpload(fileName, retryCount + 1), 2000);
            }
        }

        setRetrying((prev) => {
            const newSet = new Set(prev);
            newSet.delete(fileName);
            return newSet;
        });
    };

    const cancelUpload = (fileName) => {
        setCancelledTasks((prev) => new Set([...prev, fileName]));
        setUploadStates((prev) => ({
            ...prev,
            [fileName]: {
                ...prev[fileName],
                uploading: false,
                processing: false,
                error: "Cancelled",
            },
        }));
    };

    const pollForStatus = async (task_uuid, fileName) => {
        if (cancelledTasks.has(fileName)) return;
        let attempt = 0;
        const maxAttempts = 60;

        while (attempt < maxAttempts) {
            if (cancelledTasks.has(fileName)) return;
            attempt++;
            setUploadStates((prev) => ({
                ...prev,
                [fileName]: {
                    ...prev[fileName],
                    progress: Math.min(30 + (attempt / maxAttempts) * 65, 95),
                },
            }));

            try {
                if (attempt === 1) {
                    await new Promise((r) => setTimeout(r, 10000));
                }

                const statusRes = await fetch(`http://localhost:3000/api/v1/rodin/status?uuid=${task_uuid}`, {
                    method: "GET",
                });

                if (!statusRes.ok) {
                    const text = await statusRes.text();
                    throw new Error(`Status check failed: ${text}`);
                }

                const statusData = await statusRes.json();
                console.log("Status response:", JSON.stringify(statusData, null, 2));

                if (statusData.error && statusData.error !== "OK") {
                    if (statusData.error === "Task not found after retries") {
                        setUploadStates((prev) => ({
                            ...prev,
                            [fileName]: {
                                ...prev[fileName],
                                processing: false,
                                error: "Task not found after retries. Please re-upload or contact support.",
                            },
                        }));
                        retryUpload(fileName);
                        return;
                    }
                    throw new Error(`Status check failed: ${statusData.error}`);
                }

                const allJobsDone = statusData.jobs?.every((job) => job.status === "Done" || job.status === "Failed");
                if (allJobsDone && statusData.jobs.some((job) => job.status === "Done")) {
                    const dlRes = await fetch("http://localhost:3000/api/v1/rodin/download", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ task_uuid }),
                    });

                    if (!dlRes.ok) {
                        const text = await dlRes.text();
                        throw new Error(`Download failed: ${text}`);
                    }

                    const dlData = await dlRes.json();
                    console.log("Download response:", JSON.stringify(dlData, null, 2));

                    if (!dlData?.task?.result && !dlData?.result) {
                        throw new Error("Invalid download response structure");
                    }

                    const filesList = dlData?.task?.result?.list || dlData?.result?.list || [];
                    const glbFiles = filesList.filter((f) => f?.url?.toLowerCase().includes(".glb"));
                    if (glbFiles.length > 0) {
                        setUploadStates((prev) => ({
                            ...prev,
                            [fileName]: {
                                ...prev[fileName],
                                progress: 100,
                                processing: false,
                                glbUrl: glbFiles.map((f) => f.url),
                            },
                        }));
                        return;
                    } else {
                        throw new Error("No 3D model (.glb) found in completed task. Please contact support.");
                    }
                } else if (statusData.jobs?.every((job) => job.status === "Failed")) {
                    throw new Error("All jobs failed processing");
                }

                await new Promise((r) => setTimeout(r, 2000));
            } catch (error) {
                setUploadStates((prev) => ({
                    ...prev,
                    [fileName]: {
                        ...prev[fileName],
                        processing: false,
                        error: `Processing failed: ${error.message}`,
                    },
                }));
                return;
            }
        }

        setUploadStates((prev) => ({
            ...prev,
            [fileName]: {
                ...prev[fileName],
                processing: false,
                error: "Processing timed out. Please try again or contact support.",
            },
        }));
    };

    const handleView3D = (glbUrls, fileName) => {
        if (!Array.isArray(glbUrls)) {
            glbUrls = [glbUrls];
        }
   
        const task_uuid = uploadStates[fileName]?.task_uuid;
        navigate("/viewer", { state: { glbUrls, fileName, task_uuid } });
    };
    const removeFile = (fileName) => {
        setFiles((prev) => prev.filter((file) => file.name !== fileName));
        setUploadStates((prev) => {
            const { [fileName]: _, ...rest } = prev;
            return rest;
        });
    };

    const clearAllFiles = () => {
        setFiles([]);
        setUploadStates({});
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        handleFiles(e);
    };

    const formatFileSize = (size) => {
        return size < 1024 * 1024 ? `${(size / 1024).toFixed(1)} KB` : `${(size / (1024 * 1024)).toFixed(1)} MB`;
    };

    const completedCount = Object.values(uploadStates).filter((s) => s.glbUrl).length;
    const processingCount = Object.values(uploadStates).filter((s) => s.uploading || s.processing).length;
    const errorCount = Object.values(uploadStates).filter((s) => s.error && !s.glbUrl).length;

    const filteredFiles = Object.entries(uploadStates).filter(([_, state]) => {
        if (filter === "all") return true;
        if (filter === "uploading") return state.uploading;
        if (filter === "processing") return state.processing && !state.uploading;
        if (filter === "completed") return state.glbUrl;
        return false;
    });

    return (
        <div className="min-h-screen bg-[#0b0f19] relative overflow-hidden text-white flex flex-col">
            <div className="absolute top-1/3 -left-32 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-blue-500/30 via-purple-600/20 to-transparent blur-3xl"></div>
            <div className="absolute -top-32 right-0 w-[500px] h-[500px] rounded-full bg-gradient-to-bl from-purple-500/30 via-blue-400/20 to-transparent blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-[500px] h-[600px] rounded-full bg-gradient-to-tr from-indigo-500/20 via-cyan-400/10 to-transparent blur-2xl"></div>

            <header className="relative z-10 border-b border-white/10 backdrop-blur-sm bg-white/5">
                <div className="container mx-auto px-6 py-4 flex items-center justify-between">
                    <button
                        onClick={() => navigate("/")}
                        className="flex items-center gap-2 text-white hover:text-indigo-400 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-medium">Back to Home</span>
                    </button>
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-indigo-400" />
                        <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                            3D Converter
                        </h1>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-6 py-8 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-8"
                >
                    <h2 className="text-4xl font-bold mb-4">
                        Transform Images into{" "}
                        <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                            3D Models
                        </span>
                    </h2>
                    <p className="text-slate-300 text-lg max-w-2xl mx-auto">
                        Upload your images and watch them transform into stunning 3D models using AI-powered conversion.
                    </p>
                </motion.div>

                {Object.keys(uploadStates).length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="grid grid-cols-3 gap-4 mb-8 w-full max-w-3xl mx-auto"
                    >
                        <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4">
                            <div className="text-3xl font-bold text-green-400">{completedCount}</div>
                            <div className="text-sm text-slate-300">Completed</div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4">
                            <div className="text-3xl font-bold text-indigo-400">{processingCount}</div>
                            <div className="text-sm text-slate-300">Processing</div>
                        </div>
                        <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl p-4">
                            <div className="text-3xl font-bold text-red-400">{errorCount}</div>
                            <div className="text-sm text-slate-300">Errors</div>
                        </div>
                    </motion.div>
                )}

                <div className="flex flex-col lg:flex-row gap-6">
                    <div className="flex-1 flex flex-col items-center">
                        <div className="backdrop-blur-xl bg-white/10 border border-white/10 rounded-2xl p-8 shadow-2xl w-full max-w-3xl">
                            <motion.label
                                className={`relative flex flex-col items-center justify-center gap-4 px-8 py-16 rounded-xl cursor-pointer transition-all duration-300 border-2 border-dashed ${isDragging ? "border-indigo-400 bg-indigo-500/10 scale-105" : "border-white/20 hover:border-indigo-400/50 bg-white/5"}`}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <motion.div animate={{ rotate: isDragging ? 180 : 0 }} transition={{ duration: 0.3 }}>
                                    <Upload className="w-16 h-16 text-indigo-400" />
                                </motion.div>
                                <div className="text-center">
                                    <span className="text-xl font-semibold text-white block mb-1">Drop images here</span>
                                    <span className="text-base text-slate-300">or click to browse</span>
                                </div>
                                <p className="text-sm text-slate-400">Supports PNG, JPG • Multiple uploads</p>
                                <input
                                    type="file"
                                    accept="image/png,image/jpeg"
                                    multiple
                                    onChange={handleFiles}
                                    className="hidden"
                                    ref={fileInputRef}
                                />
                            </motion.label>
                        </div>
                    </div>

                    <motion.aside
                        initial={{ x: 100, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="w-full lg:w-[350px] flex flex-col"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 20 }}
                            className="backdrop-blur-xl bg-white/10 border border-white/10 rounded-2xl p-6 shadow-2xl h-[400px] flex flex-col"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold text-white">Upload Queue ({filteredFiles.length})</h3>
                                <motion.button
                                    whileHover={{ scale: 1.1, rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={clearAllFiles}
                                    className="p-2 text-slate-300 hover:text-red-400 transition-colors"
                                    title="Clear all"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </motion.button>
                            </div>

                            <div className="flex gap-2 mb-4">
                                {["all", "uploading", "processing", "completed"].map((f) => (
                                    <motion.button
                                        key={f}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setFilter(f)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === f ? "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white" : "bg-white/5 text-slate-300 hover:bg-white/10"}`}
                                    >
                                        {f.charAt(0).toUpperCase() + f.slice(1)}
                                    </motion.button>
                                ))}
                            </div>

                            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                                {filteredFiles.length === 0 ? (
                                    <div className="text-center text-slate-300 text-sm">
                                        {filter === "all" ? "No files uploaded yet" : `No files in ${filter} state`}
                                    </div>
                                ) : (
                                    filteredFiles.map(([fileName, state], idx) => (
                                        <motion.div
                                            key={fileName}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 20 }}
                                            transition={{ delay: idx * 0.05 }}
                                            className="flex items-start gap-3 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors group"
                                        >
                                            {state.preview ? (
                                                <img
                                                    src={state.preview}
                                                    alt={fileName}
                                                    className="w-14 h-14 object-cover rounded-lg flex-shrink-0"
                                                />
                                            ) : (
                                                <div className="w-14 h-14 bg-slate-700 rounded-lg flex items-center justify-center text-slate-400 text-xs">
                                                    No Preview
                                                </div>
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-white truncate" title={fileName}>
                                                    {fileName}
                                                </p>
                                                <p className="text-xs text-slate-400 mb-2">{state.size ? formatFileSize(state.size) : "Size unknown"}</p>
                                                {state.error ? (
                                                    <div className="flex items-center gap-2">
                                                        <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                                                        <p className="text-red-400 text-xs">
                                                            {state.retryCount > 0 ? `Retry ${state.retryCount}: ${state.error}` : state.error}
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-2">
                                                        <div className="flex items-center gap-2">
                                                            {state.uploading && (
                                                                <>
                                                                    <Upload className="w-4 h-4 text-indigo-400 animate-pulse" />
                                                                    <span className="text-xs text-slate-300">Uploading...</span>
                                                                </>
                                                            )}
                                                            {state.processing && (
                                                                <>
                                                                    <motion.div
                                                                        className="w-4 h-4 border-2 border-t-indigo-400 rounded-full"
                                                                        animate={{ rotate: 360 }}
                                                                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                                                    />
                                                                    <span className="text-xs text-slate-300">Processing...</span>
                                                                </>
                                                            )}
                                                            {state.glbUrl && (
                                                                <>
                                                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                                                    <span className="text-xs text-green-400">Complete!</span>
                                                                </>
                                                            )}
                                                        </div>
                                                        <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
                                                            <motion.div
                                                                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
                                                                initial={{ width: 0 }}
                                                                animate={{ width: `${state.progress || 0}%` }}
                                                                transition={{ duration: 0.3 }}
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex flex-col items-end gap-1">
                                                {state.glbUrl ? (
                                                    Array.isArray(state.glbUrl) && state.glbUrl.length > 1 ? (
                                                        state.glbUrl.map((url, gidx) => (
                                                            <motion.button
                                                                key={gidx}
                                                                whileHover={{ scale: 1.05 }}
                                                                whileTap={{ scale: 0.95 }}
                                                                onClick={() => handleView3D(url, fileName)}
                                                                className="px-2 py-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded text-xs font-medium shadow-lg w-full cursor-pointer"
                                                            >
                                                                View 3D Model #{gidx + 1} of {state.glbUrl.length}
                                                            </motion.button>
                                                        ))
                                                    ) : (
                                                        <motion.button
                                                            whileHover={{ scale: 1.05 }}
                                                            whileTap={{ scale: 0.95 }}
                                                            onClick={() => handleView3D(state.glbUrl, fileName)}
                                                            className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-lg text-xs font-medium shadow-lg"
                                                        >
                                                            View 3D Model
                                                        </motion.button>
                                                    )
                                                ) : state.error ? (
                                                    <motion.button
                                                        disabled={retrying.has(fileName)}
                                                        whileHover={retrying.has(fileName) ? {} : { scale: 1.05 }}
                                                        whileTap={retrying.has(fileName) ? {} : { scale: 0.95 }}
                                                        onClick={() => retryUpload(fileName)}
                                                        className={`px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium shadow-lg ${retrying.has(fileName) ? "opacity-50 cursor-not-allowed" : ""}`}
                                                    >
                                                        {retrying.has(fileName) ? "Retrying..." : "Retry"}
                                                    </motion.button>
                                                ) : state.uploading || state.processing ? (
                                                    <motion.button
                                                        whileHover={{ scale: 1.1 }}
                                                        whileTap={{ scale: 0.9 }}
                                                        onClick={() => cancelUpload(fileName)}
                                                        className="p-2 text-red-400"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </motion.button>
                                                ) : (
                                                    <motion.button
                                                        whileHover={{ scale: 1.1 }}
                                                        whileTap={{ scale: 0.9 }}
                                                        onClick={() => removeFile(fileName)}
                                                        className="p-2 text-slate-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </motion.button>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    </motion.aside>
                </div>

                {Object.keys(uploadStates).length === 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col gap-4 text-slate-300 text-center mt-8 max-w-2xl mx-auto"
                    >
                        <div className="flex items-center gap-3 justify-center">
                            <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center">
                                <span className="text-indigo-400 font-bold">1</span>
                            </div>
                            <p>Upload one or multiple images</p>
                        </div>
                        <div className="flex items-center gap-3 justify-center">
                            <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                                <span className="text-purple-400 font-bold">2</span>
                            </div>
                            <p>AI processes and converts to 3D</p>
                        </div>
                        <div className="flex items-center gap-3 justify-center">
                            <div className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center">
                                <span className="text-pink-400 font-bold">3</span>
                            </div>
                            <p>Download or view your 3D models</p>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}