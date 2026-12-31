/**
 * Single source of truth for CursorCritters sponsorship placements.
 *
 * Integration boundary:
 * This static frontend has no payment backend, webhook handler, or automated
 * profile-publishing API. Occupied records are maintained separately from
 * available positions and must only be added after payment verification and
 * profile approval (display name, avatar/logo URL, destination URL).
 *
 * Full automation would require:
 * 1. A server endpoint / checkout session creator (e.g., Stripe or GitHub Sponsors).
 * 2. Webhook payment verification before unlocking profile submission.
 * 3. A validated profile submission + moderation/publishing store feeding this data.
 */

export interface MainSponsorProfile {
  readonly name: string;
  readonly url: string;
  readonly logoUrl?: string;
}

export interface MainSponsorSlot {
  /** Active verified main sponsor, or null when the hero slot is open. */
  readonly active: MainSponsorProfile | null;
  /** Real external sponsorship destination used when no main sponsor is active. */
  readonly claimUrl: string;
}

export type CommunitySponsorBlock =
  | {
      readonly id: string;
      readonly status: "occupied";
      readonly name: string;
      readonly url: string;
      readonly avatarUrl?: string;
      readonly tag?: string;
    }
  | {
      readonly id: string;
      readonly status: "available";
      readonly label: string;
      readonly checkoutUrl: string;
    };

export const GITHUB_SPONSORS_URL = "https://github.com/sponsors/raigenlabs";

export const MAIN_SPONSOR: MainSponsorSlot = {
  active: null,
  claimUrl: GITHUB_SPONSORS_URL,
};

export const COMMUNITY_SPONSOR_BLOCKS: readonly CommunitySponsorBlock[] = [
  {
    id: "block-01",
    status: "occupied",
    name: "raigenlabs",
    url: "https://github.com/raigenlabs/kritters",
    avatarUrl: "https://github.com/raigenlabs.png?size=96",
    tag: "creator",
  },
  { id: "block-02", status: "available", label: "open slot", checkoutUrl: GITHUB_SPONSORS_URL },
  { id: "block-03", status: "available", label: "open slot", checkoutUrl: GITHUB_SPONSORS_URL },
  { id: "block-04", status: "available", label: "open slot", checkoutUrl: GITHUB_SPONSORS_URL },
  { id: "block-05", status: "available", label: "open slot", checkoutUrl: GITHUB_SPONSORS_URL },
  { id: "block-06", status: "available", label: "open slot", checkoutUrl: GITHUB_SPONSORS_URL },
  { id: "block-07", status: "available", label: "open slot", checkoutUrl: GITHUB_SPONSORS_URL },
  { id: "block-08", status: "available", label: "open slot", checkoutUrl: GITHUB_SPONSORS_URL },
  { id: "block-09", status: "available", label: "open slot", checkoutUrl: GITHUB_SPONSORS_URL },
  { id: "block-10", status: "available", label: "open slot", checkoutUrl: GITHUB_SPONSORS_URL },
  { id: "block-11", status: "available", label: "open slot", checkoutUrl: GITHUB_SPONSORS_URL },
  { id: "block-12", status: "available", label: "open slot", checkoutUrl: GITHUB_SPONSORS_URL },
];
