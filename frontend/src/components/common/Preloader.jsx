import { useEffect, useState } from "react";
import Crest from "./Crest";

const COLUMNS = 10;
const HOLD_MS = 1600; // crest + wordmark on screen before the reveal starts
const STAGGER_MS = 70; // delay between neighbouring columns
const FADE_MS = 620; // per-column fade duration
const SESSION_KEY = "luxurystay:preloaderShown";

export default function Preloader() {
  // Show once per browser tab session — reappears on a fresh visit/new tab,
  // but not on every in-app route change or manual refresh within the same tab.
  const [done, setDone] = useState(() => sessionStorage.getItem(SESSION_KEY) === "1");
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (done) return;
    sessionStorage.setItem(SESSION_KEY, "1");
    document.body.style.overflow = "hidden";

    const startExit = setTimeout(() => setLeaving(true), HOLD_MS);
    const finish = setTimeout(() => {
      setDone(true);
      document.body.style.overflow = "";
    }, HOLD_MS + COLUMNS * STAGGER_MS + FADE_MS);

    return () => {
      clearTimeout(startExit);
      clearTimeout(finish);
      document.body.style.overflow = "";
    };
  }, []);

  if (done) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center">
      {/* Curtain columns — each fades out on a stagger, left to right */}
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLUMNS }).map((_, i) => (
          <span
            key={i}
            className="h-full flex-1 bg-onyx"
            style={{
              opacity: leaving ? 0 : 1,
              transition: `opacity ${FADE_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`,
              transitionDelay: `${i * STAGGER_MS}ms`,
            }}
          />
        ))}
      </div>

      {/* Mark */}
      <div
        className="relative flex flex-col items-center"
        style={{
          opacity: leaving ? 0 : 1,
          transform: leaving ? "translateY(-10px)" : "none",
          transition: "opacity 500ms ease, transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <Crest className="crest-in h-24 w-24 sm:h-28 sm:w-28" />

        <p className="shimmer-text mt-7 font-display text-[26px] font-normal uppercase tracking-[0.42em] sm:text-[32px]">
          LuxuryStay
        </p>

        <span className="rule-grow mt-5 block h-px w-24 bg-gold/45" />

        <p
          className="rise-in mt-4 text-[8px] uppercase tracking-[0.5em] text-cream/35"
          style={{ animationDelay: "0.5s" }}
        >
          Hospitality
        </p>
      </div>
    </div>
  );
}
