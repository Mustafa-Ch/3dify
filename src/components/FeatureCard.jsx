import { motion } from "framer-motion";

export default function FeatureCard({ title, desc }) {
    return (
        <motion.div
            className="bg-white/3 p-4 rounded-xl cursor-pointer"
            whileHover={{ scale: 1.05, y: -5 }}
            animate={{ y: [0, -3, 0] }} // subtle floating effect
            transition={{ y: { repeat: Infinity, duration: 3, ease: "easeInOut" } }}
        >
            <div className="font-semibold text-white">{title}</div>
            <div className="text-xs text-slate-300 mt-2">{desc}</div>
        </motion.div>
    );
}
