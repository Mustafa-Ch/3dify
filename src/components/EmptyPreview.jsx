import { motion } from "framer-motion";

export default function EmptyPreview() {
    return (
        <motion.div
            className="text-center opacity-80"
            animate={{ y: [0, -5, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
        >
            <div className="text-slate-300">No image yet</div>
            <div className="text-xs text-slate-400">Upload to see a 3D-style preview</div>
        </motion.div>
    );
}
