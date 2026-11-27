import { useState } from "react";

const COLORS = ["#22c55e", "#0ea5e9", "#f97316", "#a855f7", "#ec4899", "#14b8a6", "#eab308"];

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("") || "A";

const colorFor = (name = "") =>
  COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % COLORS.length];

const isUsable = (url) => url && url !== "null" && !url.startsWith("null");

// Shows the photo if it loads, otherwise a colored initials circle.
const Avatar = ({ src, name, size = 48, className = "" }) => {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size, fontSize: size * 0.38 };

  if (isUsable(src) && !failed) {
    return (
      <img
        src={src}
        alt={name || "Artist"}
        className={`avatar ${className}`}
        style={style}
        onError={() => setFailed(true)}
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <span
      className={`avatar avatar-initials ${className}`}
      style={{ ...style, background: colorFor(name) }}
      aria-label={name || "Artist"}
    >
      {initials(name)}
    </span>
  );
};

export default Avatar;
