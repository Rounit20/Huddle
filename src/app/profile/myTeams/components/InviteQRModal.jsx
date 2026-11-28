"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTimes,
  faCopy,
  faCheck,
  faQrcode,
  faExternalLinkAlt,
  faDownload,
  faUserPlus,
} from "@fortawesome/free-solid-svg-icons";
import { toast } from "react-toastify";
import Link from "next/link";

export default function InviteQRModal({ open, setOpen, teamId, teamName, hackathonName }) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
  const joinUrl = `${baseUrl}/join/${teamId}`;

  useEffect(() => {
    if (open === "invite-qr" && teamId) {
      QRCode.toDataURL(joinUrl, {
        errorCorrectionLevel: "H",
        type: "image/png",
        margin: 2,
        width: 320,
        color: {
          dark: "#111111",
          light: "#FFFFFF",
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error("QR Code Error:", err));
    }
  }, [open, teamId, joinUrl]);

  if (open !== "invite-qr") return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      toast.success("Join link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `${(teamName || "team").replace(/\s+/g, "_")}_join_qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success("QR code downloaded!");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.85)", backdropFilter: "blur(6px)" }}
    >
      <div
        className="w-full max-w-md rounded-2xl overflow-hidden border shadow-2xl flex flex-col"
        style={{ backgroundColor: "#111111", borderColor: "#2A2A2A" }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between p-5 border-b"
          style={{ borderColor: "#222222", backgroundColor: "#141414" }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
              style={{ backgroundColor: "#E8001D" }}
            >
              <FontAwesomeIcon icon={faQrcode} className="text-sm" />
            </span>
            <div>
              <h2 className="font-bold text-sm text-white">Share Team Invite & QR Code</h2>
              <p className="text-[11px] text-gray-400 truncate max-w-[220px]">
                {teamName} ({hackathonName || "Microland Hackathon"})
              </p>
            </div>
          </div>

          <button
            onClick={() => setOpen(null)}
            className="text-gray-400 hover:text-white transition-colors p-1"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col items-center gap-5">
          {/* QR Code Container */}
          <div
            className="p-4 rounded-xl border flex flex-col items-center justify-center shadow-inner"
            style={{ backgroundColor: "#FFFFFF", borderColor: "#E5E5E5" }}
          >
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Team Join QR Code"
                className="w-52 h-52 object-contain rounded-lg"
              />
            ) : (
              <div className="w-52 h-52 flex items-center justify-center text-gray-400 text-xs">
                Generating QR code...
              </div>
            )}
            <p className="mt-2 text-[10px] font-bold text-gray-700 tracking-wider uppercase">
              Scan with phone camera to join
            </p>
          </div>

          {/* Join Link Input and Copy Button */}
          <div className="w-full">
            <label className="block text-[11px] font-semibold text-gray-400 mb-1 uppercase tracking-wider">
              Public Team Invite Link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={joinUrl}
                className="w-full px-3 py-2 rounded-lg text-xs font-mono text-gray-200 outline-none truncate"
                style={{ backgroundColor: "#1A1A1A", border: "1px solid #333333" }}
              />
              <button
                onClick={handleCopy}
                className="shrink-0 px-3.5 py-2 rounded-lg text-xs font-semibold text-white flex items-center gap-1.5 transition-all hover:brightness-110"
                style={{ backgroundColor: copied ? "#16a34a" : "#E8001D" }}
              >
                <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={handleDownload}
              className="py-2.5 px-3 rounded-lg text-xs font-medium text-gray-300 hover:text-white flex items-center justify-center gap-2 transition-colors border"
              style={{ backgroundColor: "#181818", borderColor: "#333333" }}
            >
              <FontAwesomeIcon icon={faDownload} />
              <span>Download QR</span>
            </button>

            <Link
              href={`/join/${teamId}`}
              target="_blank"
              className="py-2.5 px-3 rounded-lg text-xs font-medium text-gray-300 hover:text-white flex items-center justify-center gap-2 transition-colors border"
              style={{ backgroundColor: "#181818", borderColor: "#333333" }}
            >
              <FontAwesomeIcon icon={faExternalLinkAlt} />
              <span>Preview Page</span>
            </Link>
          </div>

          {/* Find Teammates Shortcut */}
          <Link
            href={`/teamMates?teamId=${teamId}&projectName=${encodeURIComponent(teamName || "")}&hackathonName=${encodeURIComponent(hackathonName || "")}`}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-2 transition-all hover:brightness-110 shadow-lg text-center"
            style={{ backgroundColor: "#E8001D" }}
            onClick={() => setOpen(null)}
          >
            <FontAwesomeIcon icon={faUserPlus} />
            <span>Find Teammates with AI for this Team</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
