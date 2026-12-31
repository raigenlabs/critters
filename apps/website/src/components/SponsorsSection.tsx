import { useState } from "react";
import {
  COMMUNITY_SPONSOR_BLOCKS,
  MAIN_SPONSOR,
  type CommunitySponsorBlock,
} from "../data/sponsors";
import { PixelIcon } from "./PixelPrimitives";

function OccupiedBlockContent({
  block,
}: {
  readonly block: Extract<CommunitySponsorBlock, { status: "occupied" }>;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initial = block.name.trim().charAt(0).toUpperCase() || "?";

  return (
    <>
      <div className="sponsor-avatar-box" aria-hidden={!block.avatarUrl || imgFailed}>
        {block.avatarUrl && !imgFailed ? (
          <img
            src={block.avatarUrl}
            alt={`${block.name} avatar`}
            className="sponsor-avatar-img"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <span className="sponsor-avatar-fallback">{initial}</span>
        )}
      </div>
      <div className="sponsor-block-meta">
        <span className="sponsor-block-name">{block.name}</span>
        {block.tag && <span className="sponsor-block-tag">{block.tag}</span>}
      </div>
    </>
  );
}

export function SponsorsSection() {
  const activeMain = MAIN_SPONSOR.active;

  return (
    <section id="sponsors" className="bg-pink pink-section">
      <div className="container">
        <div className="sponsors-header">
          <div className="sponsors-header-copy">
            <div className="eyebrow" style={{ color: "var(--color-ink)" }}>
              support open source
            </div>
            <h2 className="section-h2">sponsors</h2>
            <p className="section-lead" style={{ maxWidth: "540px" }}>
              Help keep critters free and open-source. Claim the hero spotlight as our main brand
              sponsor, or grab a community block on the pixel wall.
            </p>
          </div>

          <a
            href={activeMain ? activeMain.url : MAIN_SPONSOR.claimUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="main-sponsor-callout"
          >
            <span className="main-sponsor-kicker">main brand sponsor</span>
            <span className="main-sponsor-action">
              <span>{activeMain ? activeMain.name : "claim hero spot"}</span>
              <PixelIcon name="arrow-right" size={18} color="currentColor" />
            </span>
          </a>
        </div>

        <div className="sponsor-wall-grid" aria-label="Community sponsor blocks">
          {COMMUNITY_SPONSOR_BLOCKS.map((block) =>
            block.status === "occupied" ? (
              <a
                key={block.id}
                href={block.url}
                target="_blank"
                rel="noopener noreferrer"
                className="sponsor-block is-occupied"
              >
                <OccupiedBlockContent block={block} />
              </a>
            ) : (
              <a
                key={block.id}
                href={block.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sponsor-block is-available"
                aria-label={`Claim community sponsor ${block.id}`}
              >
                <span className="sponsor-open-plus" aria-hidden="true">
                  <PixelIcon name="plus" size={20} color="currentColor" />
                </span>
                <span className="sponsor-open-label">{block.label}</span>
              </a>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
