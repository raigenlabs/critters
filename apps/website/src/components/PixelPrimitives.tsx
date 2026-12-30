import React from "react";

interface PixelSkylineProps {
  readonly fill: string;
  readonly flip?: boolean;
}

const SKYLINE_HEIGHTS = [
  16, 32, 24, 8, 40, 40, 16, 0, 24, 48, 32, 16, 8, 24, 32, 16, 40, 24, 8, 16, 48, 48, 24, 8, 32,
  16, 0, 24, 40, 32, 16, 8, 24, 48, 24, 16, 32, 40, 8, 16, 24, 32, 48, 16, 8, 24, 32, 40, 16, 8,
  24, 48, 32, 16, 8, 24, 40, 24, 16, 32,
];

/**
 * 8px-column irregular pixel skyline divider between contrasting section backgrounds.
 */
export function PixelSkyline({ fill, flip = false }: PixelSkylineProps) {
  const colW = 8;
  const maxH = 48;
  const totalW = SKYLINE_HEIGHTS.length * colW;

  return (
    <div
      className={`pixel-skyline ${flip ? "flip" : ""}`}
      aria-hidden="true"
      style={{ lineHeight: 0 }}
    >
      <svg
        viewBox={`0 0 ${totalW} ${maxH}`}
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        style={{ width: "100%", height: "48px", display: "block" }}
      >
        {SKYLINE_HEIGHTS.map((h, idx) =>
          h > 0 ? (
            <rect
              key={idx}
              x={idx * colW}
              y={flip ? 0 : maxH - h}
              width={colW}
              height={h}
              fill={fill}
            />
          ) : null,
        )}
      </svg>
    </div>
  );
}

const PIXEL_FLOWER_PATH =
  "M14 3h4v1H14zM12 4h8v1H12zM11 5h10v1H11zM11 6h10v1H11zM11 7h10v1H11zM10 8h12v1H10zM5 9h22v1H5zM4 10h24v1H4zM3 11h26v1H3zM3 12h26v1H3zM2 13h28v1H2zM2 14h11v1H2zM19 14h11v1H19zM3 15h10v1H3zM19 15h10v1H19zM3 16h10v1H3zM19 16h10v1H19zM3 17h10v1H3zM19 17h10v1H19zM4 18h9v1H4zM19 18h9v1H19zM6 19h7v1H6zM19 19h7v1H19zM7 20h18v1H7zM6 21h20v1H6zM6 22h20v1H6zM5 23h22v1H5zM6 24h20v1H6zM6 25h20v1H6zM6 26h20v1H6zM7 27h8v1H7zM17 27h8v1H17zM8 28h6v1H8zM18 28h6v1H18z";

/**
 * Symmetrical 5-petal stepped pixel-art flower with a hollow square center.
 */
export function PixelFlower({
  size = 160,
  color = "#2668E8",
}: {
  readonly size?: number;
  readonly color?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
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
