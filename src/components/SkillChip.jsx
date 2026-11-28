"use client";

export default function SkillChip({ label, active = false, onClick, onRemove, className = "" }) {
  return (
    <span
      onClick={onClick}
      className={`skill-chip cursor-pointer select-none ${active ? "active" : ""} ${className}`}
      style={active ? {
        background: "rgba(232, 0, 29, 0.1)",
        borderColor: "#E8001D",
        color: "#E8001D",
      } : {}}
    >
      {label}
      {onRemove && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="ml-1.5 text-current opacity-60 hover:opacity-100 leading-none"
          aria-label={`Remove ${label}`}
        >
          ×
        </button>
      )}
    </span>
  );
}
