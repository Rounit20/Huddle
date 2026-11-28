"use client";

import { motion } from "framer-motion";

export default function AILoadingSpinner({ text = "AI is thinking..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-10">
      <motion.div
        className="w-12 h-12 border-4 border-[#2A2A2A] border-t-[#E8001D] rounded-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      />
      <p className="text-[#A0A0A0] text-sm font-medium animate-pulse">{text}</p>
    </div>
  );
}
