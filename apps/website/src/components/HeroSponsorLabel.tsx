import { useState } from "react";
import { MAIN_SPONSOR } from "../data/sponsors";

/**
 * Hero main-brand sponsor label driven by the shared MAIN_SPONSOR config.
 */
export function HeroSponsorLabel() {
  const [logoError, setLogoError] = useState(false);
  const active = MAIN_SPONSOR.active;

  if (active) {
    return (
      <div className="label-box hero-sponsor-label">
        <span className="hero-sponsor-prefix">sponsored by</span>
        <a
          href={active.url}
          target="_blank"
          rel="noopener noreferrer"
          className="hero-sponsor-brand"
        >
          {active.logoUrl && !logoError && (
            <img
              src={active.logoUrl}
              alt={`${active.name} logo`}
              className="hero-sponsor-logo"
              onError={() => setLogoError(true)}
            />
          )}
          <span>{active.name}</span>
        </a>
      </div>
    );
  }

  return (
    <div className="label-box hero-sponsor-label is-open">
      <span className="hero-sponsor-prefix">sponsored by</span>
      <a
        href={MAIN_SPONSOR.claimUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="hero-sponsor-brand is-claim"
        aria-label="Become the main brand sponsor for CursorCritters"
      >
        your brand?
      </a>
    </div>
  );
}
