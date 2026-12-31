import { useState } from "react";
import { COMMUNITY_SPONSOR_BLOCKS, type CommunitySponsorBlock } from "../data/sponsors";
import { PixelIcon } from "./PixelPrimitives";
import { SponsorClaimModal } from "./SponsorClaimModal";

function PixelSilhouetteFallback() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="sponsor-silhouette"
    >
      <path
        fill="currentColor"
        d="M6 2h4v1H6V2zM5 3h6v4H5V3zm1 4h4v1H6V7zM4 9h8v1H4V9zm-1 1h10v4H3v-4z"
      />
    </svg>
  );
}

function OccupiedBlockImage({
  block,
}: {
  readonly block: Extract<CommunitySponsorBlock, { status: "occupied" }>;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (block.avatarUrl && !imgFailed) {
    return (
      <img
        src={block.avatarUrl}
        alt={`${block.name} avatar`}
        className="sponsor-avatar-img"
        onError={() => setImgFailed(true)}
      />
    );
  }

  return <PixelSilhouetteFallback />;
}

export function SponsorsSection() {
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);

  return (
    <section id="sponsors" className="bg-pink pink-section">
      <div className="container">
        <div className="sponsors-header">
          <div className="eyebrow" style={{ color: "var(--color-ink)" }}>
            support open source
          </div>
          <h2 className="section-h2">sponsors</h2>
          <p className="section-lead" style={{ maxWidth: "520px", marginInline: "auto" }}>
            Help keep critters free and open-source. Claim the hero spotlight as our main brand
            sponsor, or grab one of five spots on the supporter row.
          </p>
        </div>

        <div className="sponsor-wall-scroll">
          <div className="sponsor-wall-row" role="list" aria-label="Community sponsor blocks">
            {COMMUNITY_SPONSOR_BLOCKS.map((block, index) =>
              block.status === "occupied" ? (
                <a
                  key={block.id}
                  role="listitem"
                  href={block.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sponsor-block is-occupied"
                  aria-label={`Visit sponsor ${block.name}`}
                >
                  <span className="sponsor-tooltip" aria-hidden="true">
                    {block.displayName ?? block.name}
                  </span>
                  <span className="sponsor-block-frame">
                    <OccupiedBlockImage block={block} />
                  </span>
                </a>
              ) : (
                <button
                  key={block.id}
                  type="button"
                  role="listitem"
                  className="sponsor-block is-available"
                  aria-label={`Claim available sponsor slot ${index + 1}`}
                  onClick={() => setActiveSlotId(block.id)}
                >
                  <span className="sponsor-block-frame">
                    <PixelIcon name="plus" size={18} color="currentColor" />
                  </span>
                </button>
              ),
            )}
          </div>
        </div>
      </div>

      <SponsorClaimModal slotId={activeSlotId} onClose={() => setActiveSlotId(null)} />
    </section>
  );
}
