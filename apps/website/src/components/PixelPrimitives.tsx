import React from "react";

interface PixelSkylineProps {
  /** Background color of the section above the divider. */
  readonly from: string;
  /** Background color of the section below the divider. */
  readonly to: string;
  /** When false, `to` rises from the bottom into `from`; when true, `from` hangs from the top into `to`. */
  readonly flip?: boolean;
}

const SKYLINE_HEIGHTS = [
  16, 32, 24, 8, 40, 40, 16, 0, 24, 48, 32, 16, 8, 24, 32, 16, 40, 24, 8, 16, 48, 48, 24, 8, 32,
  16, 0, 24, 40, 32, 16, 8, 24, 48, 24, 16, 32, 40, 8, 16, 24, 32, 48, 16, 8, 24, 32, 40, 16, 8,
  24, 48, 32, 16, 8, 24, 40, 24, 16, 32,
];

const SKYLINE_HEIGHTS_MOBILE = [
  16, 32, 16, 40, 24, 8, 40, 24, 8, 32, 48, 16, 8, 24, 40, 16, 32, 48, 24, 8, 32, 40, 16, 8, 32,
  48, 24, 16, 40, 24,
];

function renderSkylineSvg(
  heights: readonly number[],
  bgFill: string,
  barFill: string,
  flip: boolean,
  className: string,
) {
  const colW = 8;
  const maxH = 48;
  const totalW = heights.length * colW;

  return (
    <svg
      className={className}
      viewBox={`0 0 ${totalW} ${maxH}`}
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      style={{ width: "100%", height: "48px", display: "block" }}
    >
      <rect x={0} y={0} width={totalW} height={maxH} fill={bgFill} />
      {heights.map((h, idx) =>
        h > 0 ? (
          <rect
            key={idx}
            x={idx * colW}
            y={flip ? 0 : maxH - h}
            width={colW}
            height={h}
            fill={barFill}
          />
        ) : null,
      )}
    </svg>
  );
}

/**
 * Responsive stepped pixel skyline divider connecting two adjacent section backgrounds.
 */
export function PixelSkyline({ from, to, flip = false }: PixelSkylineProps) {
  const bgFill = flip ? to : from;
  const barFill = flip ? from : to;

  return (
    <div
      className={`pixel-skyline ${flip ? "flip" : ""}`}
      aria-hidden="true"
      style={{ lineHeight: 0 }}
    >
      {renderSkylineSvg(SKYLINE_HEIGHTS, bgFill, barFill, flip, "pixel-skyline-desktop")}
      {renderSkylineSvg(SKYLINE_HEIGHTS_MOBILE, bgFill, barFill, flip, "pixel-skyline-mobile")}
    </div>
  );
}

const PIXEL_FLOWER_PATH =
  "M10 0h5v1H10zM9 1h1v1H9zM15 1h1v1H15zM8 2h1v1H8zM16 2h1v1H16zM7 3h1v1H7zM17 3h1v1H17zM7 4h1v1H7zM17 4h1v1H17zM3 5h5v1H3zM17 5h5v1H17zM2 6h1v1H2zM8 6h1v1H8zM16 6h1v1H16zM22 6h1v1H22zM1 7h1v1H1zM8 7h1v1H8zM16 7h1v1H16zM23 7h1v1H23zM0 8h1v1H0zM9 8h1v1H9zM15 8h1v1H15zM24 8h1v1H24zM0 9h1v1H0zM9 9h1v1H9zM12 9h1v1H12zM15 9h1v1H15zM24 9h1v1H24zM0 10h1v1H0zM10 10h5v1H10zM24 10h1v1H24zM0 11h1v1H0zM10 11h1v1H10zM14 11h1v1H14zM24 11h1v1H24zM0 12h1v1H0zM9 12h2v1H9zM14 12h2v1H14zM24 12h1v1H24zM1 13h1v1H1zM8 13h3v1H8zM14 13h3v1H14zM23 13h1v1H23zM2 14h1v1H2zM5 14h3v1H5zM10 14h5v1H10zM17 14h3v1H17zM22 14h1v1H22zM3 15h2v1H3zM12 15h1v1H12zM20 15h2v1H20zM3 16h1v1H3zM12 16h1v1H12zM21 16h1v1H21zM3 17h1v1H3zM12 17h1v1H12zM21 17h1v1H21zM3 18h1v1H3zM12 18h1v1H12zM21 18h1v1H21zM3 19h1v1H3zM12 19h1v1H12zM21 19h1v1H21zM3 20h1v1H3zM12 20h1v1H12zM21 20h1v1H21zM4 21h1v1H4zM12 21h1v1H12zM20 21h1v1H20zM5 22h1v1H5zM11 22h1v1H11zM13 22h1v1H13zM19 22h1v1H19zM6 23h5v1H6zM14 23h5v1H14z";

/**
 * Symmetrical 5-petal stepped pixel-art outline flower (25x24 grid) with a hollow square center.
 */
export function PixelFlower({
  size = 336,
  color = "#E86EAF",
}: {
  readonly size?: number;
  readonly color?: string;
}) {
  return (
    <svg
      width={size}
      height={Math.round((size * 24) / 25)}
      viewBox="0 0 25 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      <path fill={color} d={PIXEL_FLOWER_PATH} />
    </svg>
  );
}

/**
 * Custom square-grid pixel icons (zero rounded corners, zero outline icon libraries).
 */
export function PixelIcon({
  name,
  size = 24,
  color = "#141414",
}: {
  readonly name:
    | "arrow-right"
    | "arrow-up"
    | "plus"
    | "close"
    | "check"
    | "sparkle"
    | "heart"
    | "menu";
  readonly size?: number;
  readonly color?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0 }}
    >
      {name === "arrow-right" && (
        <path
          fill={color}
          d="M2 7h9v2H2V7zm7-3h2v2H9V4zm2 2h2v2h-2V6zm0 2h2v2h-2V8zm-2 2h2v2H9v-2z"
        />
      )}
      {name === "arrow-up" && (
        <path
          fill={color}
          d="M7 3h2v10H7V3zM5 5h2v2H5V5zm4 0h2v2H9V5zM3 7h2v2H3V7zm8 0h2v2h-2V7z"
        />
      )}
      {name === "plus" && <path fill={color} d="M7 2h2v5h5v2H9v5H7V9H2V7h5V2z" />}
      {name === "close" && (
        <path
          fill={color}
          d="M3 3h2v2H3V3zm2 2h2v2H5V5zm2 2h2v2H7V7zm2-2h2v2H9V5zm2-2h2v2h-2V3zm-6 6h2v2H5V9zm-2 2h2v2H3v-2zm6-2h2v2H9V9zm2 2h2v2h-2v-2z"
        />
      )}
      {name === "check" && (
        <path
          fill={color}
          d="M12 3h2v2h-2V3zm-2 2h2v2h-2V5zM8 7h2v2H8V7zM6 9h2v2H6V9zM4 9h2v2H4V9zM2 7h2v2H2V7z"
        />
      )}
      {name === "sparkle" && (
        <path
          fill={color}
          d="M7 1h2v4H7V1zm0 10h2v4H7v-4zM1 7h4v2H1V7zm10 0h4v2h-4V7zM5 5h2v2H5V5zm4 0h2v2H9V5zM5 9h2v2H5V9zm4 0h2v2H9V9z"
        />
      )}
      {name === "heart" && (
        <path
          fill={color}
          d="M3 3h3v1H3V3zm7 0h3v1h-3V3zM2 4h5v2H2V4zm7 0h5v2H9V4zM2 6h12v2H2V6zm1 2h10v2H3V8zm2 2h6v2H5v-2zm2 2h2v2H7v-2z"
        />
      )}
      {name === "menu" && (
        <path fill={color} d="M2 3h12v2H2V3zm0 4h12v2H2V7zm0 4h12v2H2v-2z" />
      )}
    </svg>
  );
}

/**
 * Pixel cloud decoration with crisp stepped white highlights and soft cool-white shading.
 */
export function PixelCloud({
  width = 180,
  variant = "billow",
}: {
  readonly width?: number;
  readonly variant?: "billow" | "ridge";
}) {
  if (variant === "ridge") {
    return (
      <svg
        width={width}
        viewBox="0 0 28 11"
        shapeRendering="crispEdges"
        aria-hidden="true"
        style={{ display: "block" }}
      >
        {/* Soft pale-blue/cool-white outer shadow */}
        <rect x="16" y="1" width="2" height="1" fill="#C7DCF0" />
        <rect x="14" y="2" width="6" height="1" fill="#C7DCF0" />
        <rect x="4" y="3" width="3" height="1" fill="#C7DCF0" />
        <rect x="12" y="3" width="10" height="1" fill="#C7DCF0" />
        <rect x="3" y="4" width="21" height="1" fill="#C7DCF0" />
        <rect x="2" y="5" width="24" height="2" fill="#C7DCF0" />
        <rect x="1" y="7" width="26" height="2" fill="#C7DCF0" />
        <rect x="1" y="9" width="26" height="1" fill="#B5D0EA" />

        {/* Pure white fluffy peaks */}
        <rect x="16" y="1" width="1" height="1" fill="#FFFFFF" />
        <rect x="15" y="2" width="5" height="1" fill="#FFFFFF" />
        <rect x="5" y="3" width="2" height="1" fill="#FFFFFF" />
        <rect x="14" y="3" width="8" height="1" fill="#FFFFFF" />
        <rect x="4" y="4" width="4" height="1" fill="#FFFFFF" />
        <rect x="10" y="4" width="2" height="1" fill="#FFFFFF" />
        <rect x="14" y="4" width="10" height="1" fill="#FFFFFF" />
        <rect x="4" y="5" width="10" height="1" fill="#FFFFFF" />
        <rect x="15" y="5" width="10" height="1" fill="#FFFFFF" />
        <rect x="3" y="6" width="11" height="1" fill="#FFFFFF" />
        <rect x="16" y="6" width="10" height="1" fill="#FFFFFF" />
        <rect x="3" y="7" width="23" height="1" fill="#FFFFFF" />
        <rect x="6" y="8" width="18" height="1" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg
      width={width}
      viewBox="0 0 32 14"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      {/* Cool-white pixel shading */}
      <rect x="10" y="1" width="6" height="1" fill="#C7DCF0" />
      <rect x="8" y="2" width="10" height="1" fill="#C7DCF0" />
      <rect x="7" y="3" width="13" height="1" fill="#C7DCF0" />
      <rect x="6" y="4" width="16" height="2" fill="#C7DCF0" />
      <rect x="4" y="6" width="20" height="2" fill="#C7DCF0" />
      <rect x="3" y="8" width="24" height="2" fill="#C7DCF0" />
      <rect x="2" y="10" width="27" height="2" fill="#C7DCF0" />
      <rect x="1" y="12" width="30" height="1" fill="#B5D0EA" />

      {/* Pure white billowy body */}
      <rect x="11" y="1" width="5" height="1" fill="#FFFFFF" />
      <rect x="10" y="2" width="8" height="1" fill="#FFFFFF" />
      <rect x="9" y="3" width="11" height="1" fill="#FFFFFF" />
      <rect x="12" y="4" width="10" height="2" fill="#FFFFFF" />
      <rect x="7" y="6" width="4" height="2" fill="#FFFFFF" />
      <rect x="13" y="6" width="11" height="2" fill="#FFFFFF" />
      <rect x="6" y="8" width="6" height="2" fill="#FFFFFF" />
      <rect x="13" y="8" width="14" height="2" fill="#FFFFFF" />
      <rect x="5" y="10" width="24" height="1" fill="#FFFFFF" />
      <rect x="8" y="11" width="21" height="1" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * Operating-system window container with 2px border, 8px hard shadow, and 3 window buttons.
 */
export function OsWindow({
  title,
  variant = "pink",
  children,
  className = "",
}: {
  readonly title: string;
  readonly variant?: "pink" | "dark";
  readonly children: React.ReactNode;
  readonly className?: string;
}) {
  return (
    <div className={`os-window ${className}`}>
      <div className={`os-titlebar ${variant}`}>
        <div className="os-title-left">
          <span className="os-title-square" aria-hidden="true" />
          <span className="os-title-text">{title}</span>
        </div>
        <div className="os-win-btns" aria-hidden="true">
          <span className="os-win-btn">_</span>
          <span className="os-win-btn">□</span>
          <span className="os-win-btn">×</span>
        </div>
      </div>
      <div className="os-body">{children}</div>
    </div>
  );
}

/**
 * 10-block pixel stat meter (square 13x13 cells, 2px gap).
 */
export function PixelMeter({
  label,
  value,
  max = 10,
  color = "pink",
}: {
  readonly label: string;
  readonly value: number;
  readonly max?: number;
  readonly color?: "pink" | "green";
}) {
  return (
    <div className="meter-row">
      <span className="meter-label">{label}</span>
      <div className="meter-cells" aria-label={`${label}: ${value} of ${max}`}>
        {Array.from({ length: max }).map((_, i) => (
          <span
            key={i}
            className={`meter-cell ${i < value ? `filled ${color}` : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
