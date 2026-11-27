import { useEffect, useState } from "react";
import { isDemoMode, onDemoModeChange } from "../../api";

// Small notice shown when the API/database is offline and the site is
// running on its built-in demo gallery.
const DemoBanner = () => {
  const [demo, setDemo] = useState(isDemoMode());
  useEffect(() => onDemoModeChange(setDemo), []);
  if (!demo) return null;
  return (
    <div className="demo-banner" role="status">
      Showcase mode: browsing the built-in gallery. Your likes, favorites and uploads are saved in this browser.
    </div>
  );
};

export default DemoBanner;
