import { Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const Layout = () => {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 1500); // 1.5 sec fake loading
        return () => clearTimeout(timer);
    }, []);

    return (
        <>
            {/* Loading Screen */}
            <AnimatePresence>
                {loading && (
                    <motion.div
                        className="fixed inset-0 flex items-center justify-center bg-black z-50"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.5 } }}
                    >
                        <div className="flex space-x-2">
                            {[0, 1, 2].map((i) => (
                                <motion.div
                                    key={i}
                                    className="w-4 h-4 rounded-full bg-indigo-500"
                                    animate={{ y: ["0%", "-50%", "0%"] }}
                                    transition={{
                                        repeat: Infinity,
                                        duration: 0.6,
                                        delay: i * 0.2,
                                    }}
                                />
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Content */}
            {!loading && <Outlet />}
        </>
    );
};

export default Layout;
