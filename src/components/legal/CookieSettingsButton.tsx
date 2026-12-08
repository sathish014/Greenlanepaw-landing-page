"use client";

import { useCallback, useState } from "react";
import CookieSettings from "@/components/CookieSettings";

export default function CookieSettingsButton({ className, label = "Cookie Settings" }: { className?: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {label}
      </button>
      <CookieSettings open={open} onClose={close} />
    </>
  );
}
