import { useEffect, useState } from "react";

/** Track document visibility and mirror it on <html> for CSS pause rules. */
export function usePageVisibility() {
  const [visible, setVisible] = useState(() =>
    typeof document === "undefined" ? true : document.visibilityState === "visible",
  );

  useEffect(() => {
    const sync = () => {
      const next = document.visibilityState === "visible";
      setVisible(next);
      document.documentElement.classList.toggle("is-page-hidden", !next);
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      document.documentElement.classList.remove("is-page-hidden");
    };
  }, []);

  return visible;
}
