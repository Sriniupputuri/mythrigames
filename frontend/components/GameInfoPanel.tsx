import { Game } from "@/types";

interface GameInfoPanelProps {
  game: Game;
}

// Static placeholders — not yet modeled on Game, wire up once backend exposes them.
const PUBLISHER = "Mythri Games";
const MOBILE_COMPAT = "IOS - Android";
const GENDERS = ["Male", "Female"];
const AGE_GROUPS = ["Kids", "Teens", "YoungAdults", "Adults", "Seniors"];
const ACTIVE_GENDER = "Male";
const ACTIVE_AGE_GROUPS = ["Kids", "Teens", "YoungAdults", "Adults", "Seniors"];

function Tag({ label, active }: { label: string; active: boolean }) {
  return (
    <span
      className="px-2.5 py-1 rounded-md text-xs font-bold"
      style={
        active
          ? { background: "rgba(249,115,22,0.18)", color: "#f97316" }
          : { background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.35)" }
      }
    >
      {label}
    </span>
  );
}

export default function GameInfoPanel({ game }: GameInfoPanelProps) {
  const row = "px-4 sm:px-5 py-3.5";
  const border = { borderBottom: "1px solid rgba(255,255,255,0.08)" };

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ background: "rgba(50,18,3,0.72)", border: "1px solid rgba(255,255,255,0.07)" }}
    >
      {/* Share / Open in new tab */}
      <div className={`${row} flex items-center gap-3`} style={border}>
        <button
          className="px-4 py-1.5 rounded-full border text-sm font-bold cursor-pointer transition-colors"
          style={{ borderColor: "#f97316", color: "#fb923c" }}
          onClick={() => {
            if (navigator.share) {
              navigator.share({ title: game.title, url: window.location.href }).catch(() => {});
            } else {
              navigator.clipboard?.writeText(window.location.href).catch(() => {});
            }
          }}
        >
          Share
        </button>
        <a
          href={game.embedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-1.5 rounded-full border text-sm font-bold transition-colors"
          style={{ borderColor: "#f97316", color: "#fb923c" }}
        >
          Open in a new tab
        </a>
      </div>

      {/* Game title */}
      <div className={row} style={border}>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
          Game Title: <span className="font-bold" style={{ color: "#fff7ed" }}>{game.title}</span>
        </p>
      </div>

      {/* Publisher / mobile compatibility */}
      <div className={`${row} flex flex-wrap items-center gap-x-8 gap-y-2`} style={border}>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
          Published by: <span className="font-bold" style={{ color: "#f97316" }}>{PUBLISHER}</span>
        </p>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
          Mobile Web Compatible: <span className="font-bold" style={{ color: "#fff7ed" }}>{MOBILE_COMPAT}</span>
        </p>
      </div>

      {/* Gender / age group */}
      <div className={`${row} flex flex-wrap items-center gap-x-8 gap-y-3`} style={border}>
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-bold" style={{ color: "#fff7ed" }}>Gender</span>
          {GENDERS.map((g) => (
            <Tag key={g} label={g} active={g === ACTIVE_GENDER} />
          ))}
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-sm font-bold" style={{ color: "#fff7ed" }}>Age Group</span>
          {AGE_GROUPS.map((a) => (
            <Tag key={a} label={a} active={ACTIVE_AGE_GROUPS.includes(a)} />
          ))}
        </div>
      </div>

      {/* Description */}
      <div className={row} style={border}>
        <h3 className="text-xs font-extrabold tracking-widest uppercase mb-2" style={{ color: "#f97316" }}>
          Description
        </h3>
        <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.6)" }}>{game.description}</p>
      </div>

      {/* Instructions */}
      <div className={row}>
        <h3 className="text-xs font-extrabold tracking-widest uppercase mb-2" style={{ color: "#f97316" }}>
          Instructions
        </h3>
        <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.6)" }}>{game.instructions || "Tap or mouse"}</p>
      </div>
    </div>
  );
}
