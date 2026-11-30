import { useSyncExternalStore } from "react";

type Profile = "mobile" | "desktop";
type Size = "sm" | "md" | "lg";
const fallback: Record<Profile, Size> = { mobile: "md", desktop: "md" };
const changeEvent = "bento-density-change";
const mobileQuery = "(width < 40rem)";

function subscribe(notify: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", notify);
  window.addEventListener("storage", notify);
  window.addEventListener(changeEvent, notify);
  return () => {
    media.removeEventListener("change", notify);
    window.removeEventListener("storage", notify);
    window.removeEventListener(changeEvent, notify);
  };
}

function readSize(profile: Profile): Size {
  try {
    const stored = localStorage.getItem("bento.playground.density." + profile);
    if (stored === "sm" || stored === "md" || stored === "lg") return stored;
  } catch { /* Storage may be disabled in private sessions. */ }
  return fallback[profile];
}

export function useDensity(mobilePreview: boolean) {
  const narrow = useSyncExternalStore(subscribe, () => window.matchMedia(mobileQuery).matches, () => false);
  const profile: Profile = mobilePreview || narrow ? "mobile" : "desktop";
  const size = useSyncExternalStore(subscribe, () => readSize(profile), (): Size => "md");
  function setSize(next: Size) {
    fallback[profile] = next;
    try { localStorage.setItem("bento.playground.density." + profile, next); } catch { /* Use the session fallback. */ }
    window.dispatchEvent(new Event(changeEvent));
  }
  return { profile, size, setSize };
}
