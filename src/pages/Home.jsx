"use client"

import { useState, useRef, useEffect } from "react"
import { X, Lock, UserPlus } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import ThreeDCard from "../components/ThreeDCard"
import LoginForm from "../components/LoginForm"
import SignupForm from "../components/SignupForm"
import Navbar from "../components/Navbar"
import HeroSection from "../components/HeroSection"
import EmptyPreview from "../components/EmptyPreview"

export default function Home() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [panelOpen, setPanelOpen] = useState(false)
    const [isSignup, setIsSignup] = useState(false)
    const [uploadedSrc, setUploadedSrc] = useState(null)
    const [showDetail, setShowDetail] = useState(false)
    const [scrolled, setScrolled] = useState(false);
    const fileRef = useRef(null)

    function handleFile(e) {
        const file = e.target.files?.[0]
        if (!file) return
        const url = URL.createObjectURL(file)
        setUploadedSrc(url)
    }

    function clearUpload() {
        setUploadedSrc(null)
        if (fileRef.current) fileRef.current.value = ""
    }
    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 10) setScrolled(true);
            else setScrolled(false);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);
    const cardVariants = {
        hidden: { opacity: 0, x: 80 },
        visible: (i) => ({
            opacity: 1,
            y: 0,
            transition: { delay: i * 0.2, duration: 0.6, ease: "easeOut" },
        }),
        hover: {
            scale: 1.05,
            rotate: 1,
            boxShadow: "0px 10px 25px rgba(0,0,0,0.3)",
            transition: { duration: 0.3 },
        },
    };

    const cards = [
        {
            title: "Product Visuals",
            desc: "Turn flat photos into dimensional previews to boost conversions and engagement.",
        },
        {
            title: "Design Reviews",
            desc: "Share 3D-like context with stakeholders to shorten feedback loops.",
        },
        {
            title: "Marketing",
            desc: "Generate eye-catching hero assets from simple shots in seconds.",
        },
    ];

    return (
        <div className="min-h-screen relative overflow-hidden text-white bg-[#0b0f19]">
            {/* circular gradient glows */}

            {/* Left glow */}
            <div className="absolute top-1/3 -left-32 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-blue-500/30 via-purple-600/20 to-transparent blur-3xl"></div>

            {/* Top-right glow near navbar */}
            <div className="absolute -top-32 right-0 w-[500px] h-[500px] rounded-full bg-gradient-to-bl from-purple-500/30 via-blue-400/20 to-transparent blur-3xl"></div>

            {/* Bottom glow */}
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-indigo-500/20 via-cyan-400/10 to-transparent blur-2xl"></div>


            {/* NAVBAR */}
            <Navbar scrolled={scrolled}
                mobileMenuOpen={mobileMenuOpen}
                setMobileMenuOpen={setMobileMenuOpen}
                setPanelOpen={setPanelOpen}
                setIsSignup={setIsSignup}
            />

            {/* MAIN */}
            <main className="pt-20 max-w-6xl mx-auto px-2 sm:px-6 lg:px-8">


                <section className="w-screen relative left-1/2 right-1/2 -mx-[50vw] p-0 m-0">
                    <HeroSection
                        uploadedSrc={uploadedSrc}
                        setShowDetail={() => { }}
                        handleFile={handleFile}
                        fileRef={fileRef}
                        clearUpload={clearUpload}
                    />
                </section>

                {/* 🌟 Enhanced Info Area */}
                <section id="benefits" className="mt-20 px-2 sm:px-4 lg:px-8">
                    <motion.h2
                        initial={{ opacity: 0, y: -20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        viewport={{ once: true }}
                        className="text-center text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 mb-12"
                    >
                        Powerful Use Cases
                    </motion.h2>

                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                        viewport={{ once: true }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
                    >
                        {cards.map((card, i) => (
                            <motion.div
                                key={i}
                                initial={{
                                    opacity: 0,
                                    y: 40,
                                    scale: 0.9,
                                }}
                                whileInView={{
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                }}
                                transition={{
                                    duration: 0.6,
                                    delay: i * 0.15,
                                    ease: "easeOut",
                                }}
                                viewport={{ once: true }}
                                whileHover={{
                                    scale: 1.05,
                                    rotateX: 6,
                                    rotateY: i % 2 === 0 ? -6 : 6,
                                    boxShadow: "0 0 25px rgba(99,102,241,0.5)",
                                    transition: { type: "spring", stiffness: 180, damping: 12 },
                                }}
                                className="relative rounded-2xl overflow-hidden group bg-white/10 backdrop-blur-lg p-6 cursor-pointer border border-white/10 hover:border-indigo-400/40 transition-all duration-300"
                            >
                                {/* Animated border glow */}
                                <motion.div
                                    className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-20 blur-xl transition-all duration-500"
                                    animate={{
                                        backgroundPosition: ["0% 50%", "100% 50%"],
                                    }}
                                    transition={{
                                        repeat: Infinity,
                                        duration: 5,
                                        ease: "linear",
                                    }}
                                />

                                {/* Inner content */}
                                <div className="relative z-10">
                                    <motion.div
                                        className="w-10 h-10 mb-4 flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md"
                                        whileHover={{ rotate: 15 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        {card.icon}
                                    </motion.div>

                                    <h3 className="text-lg sm:text-xl font-semibold text-white mb-2">
                                        {card.title}
                                    </h3>
                                    <p className="text-sm text-slate-300 leading-relaxed">
                                        {card.desc}
                                    </p>
                                </div>

                                {/* Subtle shimmer effect on hover */}
                                <motion.div
                                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100"
                                    animate={{
                                        x: ["-100%", "100%"],
                                    }}
                                    transition={{
                                        repeat: Infinity,
                                        duration: 2.5,
                                        ease: "easeInOut",
                                    }}
                                />
                            </motion.div>
                        ))}
                    </motion.div>
                </section>


                <section id="how-it-works" className="mt-16 px-0 sm:px-0">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        viewport={{ once: true }}
                        className="rounded-2xl bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg p-8 ring-1 ring-white/10 shadow-lg"
                    >
                        <h2 className="text-3xl font-extrabold text-center text-white mb-10 tracking-wide">
                            How It Works
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                {
                                    step: "Step 1",
                                    title: "Upload",
                                    desc: "Choose any image. The demo stages it for a 3D-style transform.",
                                    delay: 0.1,
                                    gradient: "from-indigo-500 via-blue-500 to-cyan-400",
                                },
                                {
                                    step: "Step 2",
                                    title: "Preview",
                                    desc: "Rotate and inspect directly in your browser — no setup required.",
                                    delay: 0.2,
                                    gradient: "from-purple-500 via-pink-500 to-rose-400",
                                },
                                {
                                    step: "Step 3",
                                    title: "Integrate",
                                    desc: "Replace this demo with your AI/3D pipeline when ready.",
                                    delay: 0.3,
                                    gradient: "from-emerald-400 via-teal-500 to-blue-400",
                                },
                            ].map((card, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 50 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.7,
                                        delay: card.delay,
                                        ease: "easeOut",
                                    }}
                                    viewport={{ once: true }}
                                    whileHover={{
                                        scale: 1.07,
                                        rotateY: i === 0 ? -6 : i === 1 ? 6 : -4,
                                        rotateX: 6,
                                        transition: { type: "spring", stiffness: 180, damping: 10 },
                                    }}
                                    className="relative rounded-xl p-6 bg-white/10 backdrop-blur-xl border border-white/10 cursor-pointer group overflow-hidden shadow-md hover:shadow-lg transition-all duration-300"
                                >
                                    {/* Gradient Border Glow */}
                                    <div
                                        className={`absolute inset-0 rounded-xl border-2 border-transparent group-hover:border-${card.gradient.split(' ')[0].replace('from-', '')} group-hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] transition-all duration-500`}
                                    ></div>

                                    {/* Subtle dark overlay on hover to keep text readable */}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-60 transition-opacity duration-700 rounded-xl"></div>

                                    {/* Soft inner glow */}
                                    <div className={`absolute inset-0 bg-gradient-to-r ${card.gradient} opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-700`}></div>

                                    {/* Content */}
                                    <div className="relative z-10">
                                        <div className="text-xs text-slate-300 tracking-wide uppercase">{card.step}</div>
                                        <div className="mt-1 text-xl font-semibold text-white drop-shadow-lg">
                                            {card.title}
                                        </div>
                                        <p className="mt-2 text-sm text-slate-200 leading-relaxed drop-shadow-md">
                                            {card.desc}
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                </section>



                {/* Detail Section */}
                <section id="detail" className="mt-20 px-0 sm:px-0">
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        viewport={{ once: true }}
                        className="rounded-2xl bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-lg ring-1 ring-white/10 p-8 shadow-2xl relative overflow-hidden"
                    >
                        {/* Animated gradient light reflection */}
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-cyan-400/10 opacity-60 blur-3xl animate-pulse-slow"></div>

                        <motion.div
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                            variants={{
                                hidden: { opacity: 0, y: 50 },
                                visible: {
                                    opacity: 1,
                                    y: 0,
                                    transition: { staggerChildren: 0.15, ease: "easeOut" },
                                },
                            }}
                            className="flex flex-col lg:flex-row items-center justify-between gap-10 relative z-10"
                        >
                            {/* Text Section */}
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, x: -50 },
                                    visible: { opacity: 1, x: 0 },
                                }}
                                className="max-w-xl text-center lg:text-left"
                            >
                                <h2 className="text-3xl font-extrabold text-white tracking-wide drop-shadow-md">
                                    Detail View
                                </h2>
                                <p className="mt-3 text-[15px] text-slate-300 leading-relaxed">
                                    Explore a closer, more immersive look at your 3D-style preview.
                                    Perfect for showcasing features, technical breakdowns, and
                                    high-resolution product visuals in a clean, focused layout.
                                </p>

                                <ul className="mt-5 text-sm text-slate-300 list-disc list-inside space-y-2 text-left mx-auto lg:mx-0">
                                    <motion.li whileHover={{ x: 6 }} transition={{ type: "spring", stiffness: 200 }}>
                                        High-fidelity preview card with smooth 3D rotation
                                    </motion.li>
                                    <motion.li whileHover={{ x: 6 }} transition={{ type: "spring", stiffness: 200 }}>
                                        Clean, readable layout for deep feature exploration
                                    </motion.li>
                                    <motion.li whileHover={{ x: 6 }} transition={{ type: "spring", stiffness: 200 }}>
                                        Extend seamlessly with your AI / 3D rendering pipelines
                                    </motion.li>
                                </ul>

                                {/* Buttons */}
                                <div className="mt-8 flex items-center justify-center lg:justify-start gap-4 flex-wrap">
                                    <motion.a
                                        href="#how-it-works"
                                        whileHover={{ scale: 1.08 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-sm font-medium text-white shadow-md transition-all duration-300"
                                    >
                                        See Steps
                                    </motion.a>

                                    <motion.button
                                        whileHover={{ scale: 1.08, boxShadow: "0px 0px 20px rgba(99,102,241,0.5)" }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => {
                                            if (uploadedSrc) setShowDetail(true)
                                        }}
                                        className="px-5 py-2.5 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-sm font-semibold shadow-md text-white transition-all duration-300 disabled:opacity-60"
                                        disabled={!uploadedSrc}
                                    >
                                        Open Modal Preview
                                    </motion.button>
                                </div>
                            </motion.div>

                            {/* Preview Card Section */}
                            <motion.div
                                variants={{
                                    hidden: { opacity: 0, x: 60 },
                                    visible: { opacity: 1, x: 0 },
                                }}
                                whileHover={{
                                    scale: 1.05,
                                    rotateY: 6,
                                    rotateX: -4,
                                    transition: { type: "spring", stiffness: 200, damping: 15 },
                                }}
                                className="flex-1 min-w-[280px] flex items-center justify-center"
                            >
                                {uploadedSrc ? (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.3 }}
                                        className="rounded-xl overflow-hidden shadow-xl ring-1 ring-white/20"
                                    >
                                        <ThreeDCard src={uploadedSrc} big />
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        whileHover={{ scale: 1.03 }}
                                        className="w-full max-w-sm rounded-xl bg-white/10 p-6 text-center shadow-md hover:shadow-lg transition-all"
                                    >
                                        <div className="text-slate-300">No image yet</div>
                                        <div className="text-xs text-slate-400 mt-1">
                                            Upload above to see the detail preview here
                                        </div>
                                        <div className="mt-4">
                                            <EmptyPreview />
                                        </div>
                                    </motion.div>
                                )}
                            </motion.div>
                        </motion.div>
                    </motion.div>
                </section>



            </main>

            {/* SIDE PANEL: Login / Signup */}
            <AnimatePresence>
                {panelOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            key="backdrop"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.5 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="fixed inset-0 z-40 bg-black"
                            onClick={() => setPanelOpen(false)} // clicking backdrop closes panel
                        />

                        {/* Side Panel */}
                        <motion.aside
                            key="panel"
                            initial={{ x: "100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "100%" }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            className="fixed right-0 top-0 h-full w-full md:w-96 z-50 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-700 shadow-2xl p-6"
                        >
                            <div className="flex items-center justify-between">
                                <div className="text-lg font-semibold">{isSignup ? "Create account" : "Welcome back"}</div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setIsSignup((s) => !s)}
                                        className="px-3 py-1 rounded-md bg-white/6 text-sm inline-flex items-center gap-2"
                                    >
                                        {isSignup ? <Lock size={14} /> : <UserPlus size={14} />} {isSignup ? "Login" : "Sign up"}
                                    </button>

                                    <button onClick={() => setPanelOpen(false)} className="p-2 rounded-md">
                                        <X />
                                    </button>
                                </div>
                            </div>

                            <div className="mt-6">
                                <AnimatePresence exitBeforeEnter>
                                    {isSignup ? (
                                        <motion.div
                                            key="signup"
                                            initial={{ x: 40, opacity: 0 }}
                                            animate={{ x: 0, opacity: 1 }}
                                            exit={{ x: -40, opacity: 0 }}
                                            transition={{ duration: 0.35 }}
                                        >
                                            <SignupForm
                                                onDone={() => {
                                                    setPanelOpen(false)
                                                }}
                                            />
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="login"
                                            initial={{ x: 40, opacity: 0 }}
                                            animate={{ x: 0, opacity: 1 }}
                                            exit={{ x: -40, opacity: 0 }}
                                            transition={{ duration: 0.35 }}
                                        >
                                            <LoginForm
                                                onDone={() => {
                                                    setPanelOpen(false)
                                                }}
                                            />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>


            {/* Detail modal for larger 3D view */}
            <AnimatePresence>
                {showDetail && uploadedSrc && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 20 }}
                            transition={{ type: "spring", stiffness: 300, damping: 28 }}
                            className="bg-slate-800 rounded-2xl p-6 w-[95%] max-w-4xl"
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <h3 className="text-xl font-semibold">3D Preview</h3>
                                    <p className="text-sm text-slate-300">Rotate and inspect your converted model.</p>
                                </div>

                                <div className="ml-auto flex items-center gap-2">
                                    <button className="px-3 py-2 rounded-md bg-white/6" onClick={() => setShowDetail(false)}>
                                        Close
                                    </button>
                                </div>
                            </div>

                            <div className="mt-6 flex items-center justify-center">
                                <ThreeDCard src={uploadedSrc} big />
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <footer className="mt-16 py-8 text-center text-xs text-slate-400">
                <div className="h-px w-full bg-white/10 mb-6" />
                <p>© {new Date().getFullYear()} 3Dify — Convert images into immersive 3D previews with AI.</p>
            </footer>
        </div>
    )
}


