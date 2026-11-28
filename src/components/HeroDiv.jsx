"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faRocket, faBolt } from "@fortawesome/free-solid-svg-icons";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export default function HeroDiv() {
  return (
    <section
      className="relative min-h-[90vh] flex items-center overflow-hidden"
      style={{ backgroundColor: "var(--bg-primary)" }}
    >
      {/* Background grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(#E8001D 1px, transparent 1px), linear-gradient(90deg, #E8001D 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Red glow blobs */}
      <div
        className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full blur-[120px] pointer-events-none"
        style={{ background: "rgba(232, 0, 29, 0.06)" }}
      />
      <div
        className="absolute bottom-1/4 left-1/4 w-72 h-72 rounded-full blur-[100px] pointer-events-none"
        style={{ background: "rgba(30, 111, 255, 0.04)" }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-20 w-full">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-col items-center text-center gap-8 max-w-4xl mx-auto"
        >
          {/* Badge */}
          <motion.div variants={item}>
            <span
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest px-4 py-2 rounded-sm border"
              style={{
                color: "#E8001D",
                borderColor: "rgba(232, 0, 29, 0.3)",
                backgroundColor: "rgba(232, 0, 29, 0.05)",
                fontFamily: "'Inter', sans-serif",
              }}
            >
              <FontAwesomeIcon icon={faBolt} className="text-[10px]" />
              Microland Hackathon Challenge
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            variants={item}
            className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif", color: "var(--text-primary)" }}
          >
            Build Smarter Teams.{" "}
            <span style={{ color: "#E8001D" }}>Ship Faster.</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            variants={item}
            className="text-lg md:text-xl leading-relaxed max-w-2xl"
            style={{ color: "var(--text-secondary)", fontFamily: "'Inter', sans-serif" }}
          >
            Describe your project. Get an AI-generated architecture plan. Connect with
            skill-matched teammates and send outreach in one click.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={item} className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/createTeam"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-md font-semibold text-white text-sm transition-all duration-200 hover:-translate-y-0.5"
              style={{
                background: "linear-gradient(135deg, #E8001D, #FF4444)",
                boxShadow: "0 4px 20px rgba(232, 0, 29, 0.3)",
                fontFamily: "'Inter', sans-serif",
              }}
              onMouseOver={e => {
                e.currentTarget.style.background = "linear-gradient(135deg, #B5001A, #E8001D)";
                e.currentTarget.style.boxShadow = "0 6px 28px rgba(232, 0, 29, 0.5)";
              }}
              onMouseOut={e => {
                e.currentTarget.style.background = "linear-gradient(135deg, #E8001D, #FF4444)";
                e.currentTarget.style.boxShadow = "0 4px 20px rgba(232, 0, 29, 0.3)";
              }}
            >
              <FontAwesomeIcon icon={faRocket} />
              Build Your Team
            </Link>
            <Link
              href="/teams"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-md font-medium text-sm transition-all duration-200 hover:bg-black/5 dark:hover:bg-white/5"
              style={{
                color: "var(--text-secondary)",
                border: "1px solid var(--border-color)",
                fontFamily: "'Inter', sans-serif",
              }}
              onMouseOver={e => { e.currentTarget.style.borderColor = "#E8001D"; e.currentTarget.style.color = "#E8001D"; }}
              onMouseOut={e => { e.currentTarget.style.borderColor = "var(--border-color)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
            >
              Browse Teams
              <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
            </Link>
          </motion.div>

          {/* Trust indicators */}
          <motion.div variants={item} className="flex flex-wrap gap-6 justify-center pt-2">
            {[
              "✦ Free to use",
              "✦ AI-powered matching",
              "✦ Real-time collaboration",
              "✦ One-click email outreach",
            ].map((text) => (
              <span
                key={text}
                className="text-xs"
                style={{ color: "var(--text-muted)", fontFamily: "'Inter', sans-serif" }}
              >
                {text}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
        >
          {[
            { value: "500+", label: "Registered Users" },
            { value: "200+", label: "Teams Created" },
            { value: "50+", label: "Skill Tags" },
            { value: "AI", label: "Powered Matching" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-1 p-4 rounded-md shadow-sm"
              style={{
                backgroundColor: "var(--bg-secondary)",
                border: "1px solid var(--border-color)",
              }}
            >
              <span
                className="text-2xl font-bold"
                style={{ color: "#E8001D", fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {stat.value}
              </span>
              <span
                className="text-xs text-center"
                style={{ color: "var(--text-muted)", fontFamily: "'Inter', sans-serif" }}
              >
                {stat.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
