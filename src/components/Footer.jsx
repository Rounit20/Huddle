"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGithub,
  faLinkedin,
  faTwitter,
} from "@fortawesome/free-brands-svg-icons";
import { faBolt, faEnvelope } from "@fortawesome/free-solid-svg-icons";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="mt-20 w-full overflow-x-hidden z-20"
      style={{
        backgroundColor: "var(--bg-primary)",
        borderTop: "1px solid var(--border-color)",
      }}
    >
      {/* Top red accent bar */}
      <div style={{ height: "2px", background: "linear-gradient(90deg, #E8001D, transparent)" }} />

      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand column */}
          <div className="flex flex-col gap-4">
            <Link href="/" className="flex flex-col group w-fit select-none">
              <span
                className="text-2xl font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[#E8001D] transition-colors duration-200 leading-none"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Huddle<span className="text-[#E8001D]">.</span>
              </span>
              <span
                className="text-[10px] tracking-widest uppercase font-semibold text-[var(--text-muted)] mt-1"
                style={{ fontFamily: "'Inter', sans-serif", letterSpacing: "0.15em" }}
              >
                by <span className="text-[#E8001D]">MicroLand</span>
              </span>
            </Link>
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed max-w-xs">
              AI-powered team formation platform for hackathons. Build smarter teams, ship faster.
            </p>
            <div className="flex gap-3 mt-2">
              <a
                href="https://github.com/shauryaadi99/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--text-muted)] hover:text-[#E8001D] transition-colors"
              >
                <FontAwesomeIcon icon={faGithub} className="text-lg" />
              </a>
              <a
                href="#"
                className="text-[var(--text-muted)] hover:text-[#E8001D] transition-colors"
              >
                <FontAwesomeIcon icon={faLinkedin} className="text-lg" />
              </a>
              <a
                href="#"
                className="text-[var(--text-muted)] hover:text-[#E8001D] transition-colors"
              >
                <FontAwesomeIcon icon={faTwitter} className="text-lg" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col gap-3">
            <h4
              className="text-[var(--text-primary)] text-sm font-semibold uppercase tracking-wider mb-1"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Quick Links
            </h4>
            {[
              { href: "/", label: "Home" },
              { href: "/teams", label: "Browse Teams" },
              { href: "/teamMates", label: "Find Teammates" },
              { href: "/createTeam", label: "Build a Team" },
              { href: "/login", label: "Sign In" },
              { href: "/signup", label: "Get Started" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[var(--text-muted)] text-sm hover:text-[#E8001D] transition-colors w-fit"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Contact / Info */}
          <div className="flex flex-col gap-3">
            <h4
              className="text-[var(--text-primary)] text-sm font-semibold uppercase tracking-wider mb-1"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Platform
            </h4>
            <div className="flex items-center gap-2 text-[var(--text-secondary)] text-sm">
              <FontAwesomeIcon icon={faBolt} className="text-[#E8001D] text-xs" />
              AI-Powered Architecture Plans
            </div>
            <div className="flex items-center gap-2 text-[var(--text-secondary)] text-sm">
              <FontAwesomeIcon icon={faBolt} className="text-[#E8001D] text-xs" />
              Smart Skill Matching
            </div>
            <div className="flex items-center gap-2 text-[var(--text-secondary)] text-sm">
              <FontAwesomeIcon icon={faBolt} className="text-[#E8001D] text-xs" />
              One-Click Email Outreach
            </div>
            <div className="flex items-center gap-2 text-[var(--text-secondary)] text-sm">
              <FontAwesomeIcon icon={faBolt} className="text-[#E8001D] text-xs" />
              Real-Time Team Chat
            </div>
            <a
              href="mailto:support@microland-team.com"
              className="flex items-center gap-2 text-[var(--text-muted)] text-sm hover:text-[#E8001D] transition-colors mt-2"
            >
              <FontAwesomeIcon icon={faEnvelope} className="text-xs" />
              support@microland-team.com
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#5A5A5A]"
          style={{ borderTop: "1px solid #2A2A2A" }}
        >
          <p>
            &copy; {year} Huddle by MicroLand. Built for the Microland Hackathon Challenge.
          </p>
          <p>
            Made with <span className="text-[#E8001D]">♥</span> by{" "}
            <a
              href="https://github.com/shauryaadi99/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#A0A0A0] hover:text-[#E8001D] transition-colors underline"
            >
              Shaurya Aditya Verma
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
