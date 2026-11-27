import { useState } from "react";

const FALLBACK = "/placeholder-art.svg";

// <img> that never shows a broken icon: swaps to a placeholder on error.
const ArtImage = ({ src, alt, className = "", ...rest }) => {
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={!src || failed ? FALLBACK : src}
      alt={alt || "Artwork"}
      className={className}
      loading="lazy"
      onError={() => setFailed(true)}
      {...rest}
    />
  );
};

export default ArtImage;
