"use client";

import { useCallback, useState } from "react";
import CookieSettings from "@/components/CookieSettings";
import type { Dict } from "@/lib/i18n";

export default function CookieSettingsButton({ className, t }: { className?: string; t: Dict["cookies"] }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {t.title}
      </button>
      <CookieSettings t={t} open={open} onClose={close} />
    </>
  );
}
