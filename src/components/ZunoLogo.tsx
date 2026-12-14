// Zuno PetCare wordmark: paw mark on a rounded tile plus the name in Outfit.
// tone="light" for dark backgrounds (header, footer), tone="dark" for light pages.
export default function ZunoLogo({ tone = "light", size = 30 }: { tone?: "light" | "dark"; size?: number }) {
  const light = tone === "light";
  const tile = light ? "#f6e0ae" : "#114f3c";
  const paw = light ? "#114f3c" : "#f6e0ae";
  const main = light ? "#ffffff" : "#114f3c";
  const accent = light ? "#f6e0ae" : "#b5704f";
  return (
    <span className="zuno-logo" style={{ display: "inline-flex", alignItems: "center", gap: `${Math.round(size * 0.32)}px`, lineHeight: 1 }}>
      <span aria-hidden="true" style={{ width: `${size}px`, height: `${size}px`, flex: "none", borderRadius: `${Math.round(size * 0.32)}px`, background: tile, display: "grid", placeItems: "center" }}>
        <svg width={Math.round(size * 0.62)} height={Math.round(size * 0.62)} viewBox="0 0 24 24" fill={paw}>
          <ellipse cx="12" cy="16" rx="5" ry="4.2" />
          <circle cx="5.5" cy="10" r="2.2" />
          <circle cx="9.5" cy="5.8" r="2.2" />
          <circle cx="14.5" cy="5.8" r="2.2" />
          <circle cx="18.5" cy="10" r="2.2" />
        </svg>
      </span>
      <span style={{ fontFamily: "var(--font-outfit), sans-serif", fontSize: `${Math.round(size * 0.8)}px`, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
        <span style={{ fontWeight: 800, color: main }}>Zuno</span>
        <span style={{ fontWeight: 500, color: accent, marginLeft: `${Math.round(size * 0.14)}px` }}>PetCare</span>
      </span>
    </span>
  );
}
