"use client"

import { Menu, X, Lock } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

export default function Navbar({
    scrolled,
    setMobileMenuOpen,
    mobileMenuOpen,
    setPanelOpen,
    setIsSignup,
}) {
    const navLinks = [
        { href: "#benefits", label: "Features" },
        { href: "#how-it-works", label: "How it Works" },
        { href: "#detail", label: "Pricing" },
    ]

    return (
        <motion.nav
            initial={{ y: -80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className={`fixed top-0 w-full z-40 transition-all duration-500 ${scrolled
                    ? "backdrop-blur-lg bg-white/5 shadow-lg"
                    : "bg-transparent"
                }`}
        >
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between py-5 relative">
                    {/* Logo with subtle animation */}
                    <motion.div
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.3 }}
                        className="text-3xl font-extrabold tracking-tight text-indigo-400"
                    >
                        3Dify
                    </motion.div>

                    {/* Desktop Links */}
                    <div className="hidden md:flex items-center gap-8 ml-6 text-[15px] font-medium text-gray-100">
                        {navLinks.map((link) => (
                            <motion.a
                                key={link.href}
                                href={link.href}
                                whileHover={{ scale: 1.1, color: "#a5b4fc" }}
                                transition={{ type: "spring", stiffness: 300 }}
                                className="relative group transition-all"
                            >
                                {link.label}
                                <span className="absolute left-0 -bottom-1 w-0 group-hover:w-full transition-all duration-300 h-[2px] bg-indigo-400"></span>
                            </motion.a>
                        ))}
                    </div>

                    {/* Buttons */}
                    <div className="flex items-center gap-3">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                                setPanelOpen(true)
                                setIsSignup(false)
                            }}
                            className="hidden md:inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-sm font-semibold shadow-md hover:shadow-lg transition-all text-white"
                        >
                            <Lock size={16} /> Login
                        </motion.button>

                        {/* Mobile Menu Button with animated transition */}
                        <motion.button
                            whileHover={{ scale: 1.15, rotate: 5 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setMobileMenuOpen((s) => !s)}
                            className="md:hidden p-2 rounded-lg hover:bg-indigo-500/20 transition-all relative"
                        >
                            <AnimatePresence mode="wait" initial={false}>
                                {mobileMenuOpen ? (
                                    <motion.div
                                        key="close"
                                        initial={{ rotate: -90, opacity: 0 }}
                                        animate={{ rotate: 0, opacity: 1 }}
                                        exit={{ rotate: 90, opacity: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <X className="text-indigo-300" />
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="menu"
                                        initial={{ rotate: 90, opacity: 0 }}
                                        animate={{ rotate: 0, opacity: 1 }}
                                        exit={{ rotate: -90, opacity: 0 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <Menu className="text-indigo-300" />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.button>
                    </div>

                    {/* Gradient divider line - extended beyond edges */}
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: "110%" }}
                        transition={{ duration: 1, delay: 0.5 }}
                        className="absolute bottom-0 left-[-5%] h-[2px] bg-gradient-to-r from-transparent via-indigo-400/80 to-transparent"
                    />
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: "easeInOut" }}
                        className="md:hidden px-6 pb-4 pt-2 bg-black/50 backdrop-blur-lg border-t border-indigo-500/30"
                    >
                        <motion.div
                            initial="hidden"
                            animate="visible"
                            variants={{
                                hidden: { opacity: 0, y: -20 },
                                visible: {
                                    opacity: 1,
                                    y: 0,
                                    transition: { staggerChildren: 0.1 },
                                },
                            }}
                            className="flex flex-col gap-4 text-[15px] text-gray-100 font-medium"
                        >
                            {navLinks.map((link) => (
                                <motion.a
                                    key={link.href}
                                    whileHover={{ scale: 1.05, color: "#a5b4fc" }}
                                    href={link.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="transition-all"
                                >
                                    {link.label}
                                </motion.a>
                            ))}

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    setPanelOpen(true)
                                    setIsSignup(false)
                                    setMobileMenuOpen(false)
                                }}
                                className="mt-3 px-4 py-2 rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all"
                            >
                                <Lock size={16} className="inline-block mr-2" /> Login
                            </motion.button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.nav>
    )
}
