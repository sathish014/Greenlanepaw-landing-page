import { useEffect } from "react";

// Every element with the same data-eq value gets the same number of text lines, so the cards of a group look alike.
// A text shorter than the longest one in its group is given a slightly narrower measure until it wraps to the same
// number of lines. The font size never changes.

const lines = (el: HTMLElement) => Math.round(el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight));

function equalize() {
  const groups = new Map<string, HTMLElement[]>();
  for (const el of document.querySelectorAll<HTMLElement>("[data-eq]")) {
    el.style.maxWidth = "";
    el.style.minHeight = "";
    el.style.textWrap = "";
    if (!el.offsetWidth) continue; // Next keeps recently visited languages in the page, hidden
    const key = el.dataset.eq!;
    groups.set(key, [...(groups.get(key) ?? []), el]);
  }

  for (const els of groups.values()) {
    for (const el of els) el.style.textWrap = "pretty";
    const target = Math.max(...els.map(lines));
    const height = Math.max(...els.map((el) => el.offsetHeight));
    for (const el of els) {
      if (lines(el) < target) {
        // Widest measure that still gives `target` lines (binary search, whole pixels).
        const full = el.offsetWidth;
        let lo = Math.round(full * 0.5);
        let hi = full;
        el.style.maxWidth = lo + "px";
        if (lines(el) < target) {
          el.style.maxWidth = ""; // too short to reach the target: only match the height
        } else {
          while (hi - lo > 1) {
            const mid = (lo + hi) >> 1;
            el.style.maxWidth = mid + "px";
            if (lines(el) >= target) lo = mid;
            else hi = mid;
          }
          el.style.maxWidth = lo + "px";
        }
      }
      el.style.minHeight = height + "px";
    }
  }
}

/** Runs again when the window width, the loaded fonts or `dep` (e.g. how many cards are shown) change. */
export default function useEqualLines(dep: unknown) {
  useEffect(() => {
    let frame = 0;
    let timer = 0;
    let width = window.innerWidth;
    const run = () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      frame = requestAnimationFrame(equalize);
      timer = window.setTimeout(equalize, 150); // background tabs pause frames
    };
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      run();
    };
    run();
    window.addEventListener("resize", onResize);
    document.fonts?.addEventListener("loadingdone", run);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      document.fonts?.removeEventListener("loadingdone", run);
    };
  }, [dep]);
}
