import { useEffect, useEffectEvent, useRef } from "react";

const FOCUSABLE = "a[href],button:not([disabled]),input:not([disabled]),select,textarea";

/** Modal dialog behaviour: focus moves in, Tab stays inside, Escape closes, the page behind stops scrolling, focus returns. */
export default function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      const box = ref.current;
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !box) return;
      const items = [...box.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetWidth);
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (e.shiftKey ? at === first || at === box || !box.contains(at) : at === last || !box.contains(at)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      opener?.focus({ preventScroll: true });
    };
  }, [open]);

  return ref;
}
