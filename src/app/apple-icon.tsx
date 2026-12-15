import { ImageResponse } from "next/og";

// Home-screen icon for iOS: the Zuno PetCare paw mark on brand green.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#114f3c" }}>
        <svg width="112" height="112" viewBox="0 0 24 24" fill="#f6e0ae">
          <ellipse cx="12" cy="16" rx="5" ry="4.2" />
          <circle cx="5.5" cy="10" r="2.2" />
          <circle cx="9.5" cy="5.8" r="2.2" />
          <circle cx="14.5" cy="5.8" r="2.2" />
          <circle cx="18.5" cy="10" r="2.2" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
