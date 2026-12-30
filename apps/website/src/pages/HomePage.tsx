import { useRef, useState } from "react";
import { getCharacterById, gojo, listCharacters, luffy, oneko, tanjiro } from "cursor-critters";
import { CharacterRosterSection } from "../components/CharacterRosterSection";
import { HeroCatStack } from "../components/HeroCatStack";
import { HeroGroupCritters } from "../components/HeroGroupCritters";
import {
  OsWindow,
  PixelCloud,
  PixelFlower,
  PixelIcon,
  PixelSkyline,
} from "../components/PixelPrimitives";
import { PlaygroundPanel } from "../components/PlaygroundPanel";
import { ScrollRevealText, type RevealSegment } from "../components/ScrollRevealText";
import { SponsorsSection } from "../components/SponsorsSection";
import { SpritePreview } from "../components/SpritePreview";

export type PageRoute = "home" | "gallery" | "playground" | "docs";

interface HomePageProps {
  readonly onNavigate: (route: PageRoute) => void;
  readonly selectedCharacterId: string;
  readonly onSelectCharacterId: (id: string) => void;
  readonly onSelectForPlayground: (characterId: string) => void;
}

const INSTALL_CMD = "npm install cursor-critters";

const REVEAL_SEGMENTS: readonly RevealSegment[] = [
  { text: "GIVE YOUR WEBSITE A " },
  { sprite: { character: gojo, animation: "float", frameIndex: 0, aspect: 36 / 47 } },
  { text: "PIXEL COMPANION", highlight: true },
  { text: ". CRITTERS BRINGS " },
  { text: "SPRITE SHEETS TO LIFE", highlight: true },
  { text: "—PETS THAT " },
  { sprite: { character: luffy, animation: "idle", frameIndex: 0, aspect: 52 / 103 } },
  { text: "WALK, RUN AND SLEEP", highlight: true },
  { text: ", POWERED BY ONE CANVAS 2D ENGINE THAT NEVER GETS IN " },
  { sprite: { character: tanjiro, animation: "happy", frameIndex: 0, aspect: 69 / 104 } },
  { text: "YOUR WAY." },
];

const ENGINE_FEATURES = [
  {
    num: "01",
    title: "8-direction gait",
    desc: "Automatic N, NE, E, SE, S, SW, W, NW vector detection with optional flipX mirroring.",
    chips: ["atan2 sectors", "nearest fallback", "flipX support", "zero jitter"],
  },
  {
    num: "02",
    title: "distance-synced walk",
    desc: "Stride-based gait clock locks footsteps to CSS pixels travelled across 30–144 Hz displays.",
    chips: ["stridePixels", "48px stop radius", "no foot sliding", "delta-time"],
  },
  {
    num: "03",
    title: "one-shot actions",
    desc: "Trigger signature attacks, emotes, or alert wake-ups that complete cleanly and return to idle.",
    chips: ["startAction()", "onActionComplete", "per-frame durationMs", "cancelOnMove"],
  },
  {
    num: "04",
    title: "autonomous idles",
    desc: "Weighted randomized idle actions and progressive specialIdles (sit, scratch, sleep) after timeout.",
    chips: ["idleActions", "specialIdles", "non-repeating", "configurable interval"],
  },
  {
    num: "05",
    title: "pointer-transparent",
    desc: "Overlay Canvas 2D renders with pointer-events: none so buttons and links behind never get blocked.",
    chips: ["Canvas 2D", "imageSmoothing=false", "onCharacterClick", "multi-instance"],
  },
  {
    num: "06",
    title: "accessible & clean",
    desc: "Respects prefers-reduced-motion out of the box and cleans up RAF loops and listeners on unmount.",
    chips: ["reduced-motion", "strict TS", "runtime validation", "zero leaks"],
  },
];

export function HomePage({
  onNavigate,
  selectedCharacterId,
  onSelectCharacterId,
  onSelectForPlayground,
}: HomePageProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [openRow, setOpenRow] = useState<string | null>(null);

  const characters = listCharacters();
  const pikachu = getCharacterById("pikachu") ?? oneko;
  const batman = getCharacterById("batman") ?? oneko;
  const luffy = getCharacterById("luffy") ?? oneko;
  const tanjiro = getCharacterById("tanjiro") ?? oneko;
  const guts = getCharacterById("guts") ?? oneko;

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const marqueePink = characters.map((c) => c.id);
  const marqueeInk = [
    "zero boring",
    "8 directions",
    "crisp pixels",
    "one engine",
    "canvas 2d",
    "react ready",
  ];

  return (
    <>
      {/* HERO */}
      <section ref={heroRef} className="bg-light hero-section">
        <div className="hero-decor-cloud-left">
          <PixelCloud width={236} variant="billow" />
        </div>
        <div className="hero-decor-cloud-right">
          <PixelCloud width={186} variant="ridge" />
        </div>
        <div className="hero-decor-cloud-center">
          <PixelCloud width={118} variant="ridge" />
        </div>

        <div className="hero-decor-critter-left">
          <div className="speech-bubble">ZZZ</div>
          <SpritePreview character={guts} animation="sleeping" frameIndex={1} scale={1.25} />
        </div>

        <div className="hero-decor-critter-right">
          <div className="speech-bubble">HELLO</div>
          <SpritePreview character={tanjiro} animation="wave" scale={1.25} />
        </div>

        <HeroGroupCritters containerRef={heroRef} zIndex={1} />

        <div className="container hero-inner">
          <div className="label-box">
            <HeroCatStack />
            <span>react + canvas 2d pixel companions</span>
          </div>

          <h1 className="hero-h1">
            <span className="hero-line-1">CRITTERS</span>
            <span className="hero-line-2">FOR THE WEB</span>
          </h1>

          <p className="hero-subline">PIXELS THAT FOLLOW YOUR CURSOR</p>

          <div className="hero-install-box">
            <code>$ {INSTALL_CMD}</code>
            <button type="button" className="px-btn px-btn-sm" onClick={() => void copyInstall()}>
              {copied ? "copied!" : "copy"}
            </button>
          </div>

          <div className="hero-actions">
            <button
              type="button"
              className="px-btn px-btn-hero"
              onClick={() => {
                document.getElementById("playground-anchor")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <span>try playground</span>
              <PixelIcon name="arrow-right" size={22} />
            </button>

            <button
              type="button"
              className="px-text-link"
              onClick={() => onNavigate("gallery")}
            >
              <span className="underline">see all critters</span>
              <PixelIcon name="arrow-right" size={18} />
            </button>
          </div>

          <div className="hero-blurbs">
            <div className="hero-blurb">
              ONE UNIVERSAL ENGINE. MANY INDEPENDENT CHARACTERS. ONE JSON CONFIG.
            </div>
            <div className="hero-blurb right">
              ZERO BLUR. ZERO BORDER RADIUS. CRISP NEAREST-NEIGHBOR SPRITE RENDERING.
            </div>
          </div>
        </div>
      </section>

      {/* INTRO REVEAL PARAGRAPH (the cool text below hero!) */}
      <section className="bg-light reveal-section">
        <div className="container">
          <ScrollRevealText segments={REVEAL_SEGMENTS} />
        </div>
      </section>

      {/* STATS */}
      <section className="bg-light stats-section">
        <div className="stats-decor-flower" aria-hidden="true">
          <PixelFlower size={336} color="#E86EAF" />
        </div>
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-num-row">
                <span className="stat-num">{characters.length}</span>
                <span className="stat-plus">+</span>
              </div>
              <div className="stat-label">built-in critters ready to drop in</div>
            </div>
            <div className="stat-item">
              <div className="stat-num-row">
                <span className="stat-num">8</span>
                <span className="stat-plus">+</span>
              </div>
              <div className="stat-label">directional walk &amp; run gaits</div>
            </div>
            <div className="stat-item">
              <div className="stat-num-row">
                <span className="stat-num">0</span>
                <span className="stat-plus">+</span>
              </div>
              <div className="stat-label">runtime dependencies outside react</div>
            </div>
          </div>
        </div>
      </section>

      {/* CROSSED RIBBON MARQUEES */}
      <div className="bg-light ribbons-wrapper" aria-hidden="true">
        <div className="ribbon-band pink-band">
          <div className="ribbon-track">
            {[...marqueePink, ...marqueePink].map((item, idx) => (
              <span key={idx} style={{ display: "inline-flex", alignItems: "center", gap: "36px" }}>
                <span>{item}</span>
                <PixelIcon name="plus" size={22} />
              </span>
            ))}
          </div>
        </div>
        <div className="ribbon-band ink-band">
          <div className="ribbon-track">
            {[...marqueeInk, ...marqueeInk].map((item, idx) => (
              <span key={idx} style={{ display: "inline-flex", alignItems: "center", gap: "36px" }}>
                <span>{item}</span>
                <PixelIcon name="plus" size={22} color="#E0579C" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* WHO WE ARE / ARCHITECTURE */}
      <section className="bg-light about-section">
        <div className="container">
          <h2 className="section-h2 caps">WHY CRITTERS?</h2>

          <div className="about-grid">
            <OsWindow title="about_critters.txt" variant="pink">
              <p style={{ fontSize: "18px", fontWeight: 500, lineHeight: "29px", marginTop: 0 }}>
                <strong>critters</strong> is an open-source React + TypeScript library built around
                one simple rule: a character should never require rewriting the animation engine.
              </p>
              <p style={{ fontSize: "17px", fontWeight: 500, lineHeight: "28px" }}>
                Supply any transparent sprite sheet and a declarative <code>character.json</code>.
                Our Canvas 2D controller handles elapsed-time frames, distance-synced strides,
                8-direction vectors, and clean unmounting automatically.
              </p>
              <div style={{ marginTop: "24px", display: "flex", alignItems: "center", gap: "16px" }}>
                <button
                  type="button"
                  className="px-text-link"
                  style={{ color: "var(--color-accent)" }}
                  onClick={() => onNavigate("docs")}
                >
                  <span className="underline" style={{ borderColor: "var(--color-accent)" }}>
                    &gt; read the architecture docs
                  </span>
                </button>
              </div>
            </OsWindow>

            <div className="tilted-stack">
              <div className="tilted-card tilt-1">
                <div className="icon-tile pink">
                  <PixelIcon name="sparkle" size={28} />
                </div>
                <div>
                  <h3 style={{ margin: "0 0 8px", fontSize: "20px", fontWeight: 700 }}>
                    one universal engine
                  </h3>
                  <p style={{ margin: 0, fontSize: "15px", lineHeight: "24px" }}>
                    Oneko, Pikachu, Batman, Luffy, Tanjiro, Gojo, and Guts all run on the exact
                    same reusable controller.
                  </p>
                </div>
              </div>

              <div className="tilted-card tilt-2">
                <div className="icon-tile green">
                  <PixelIcon name="check" size={28} />
                </div>
                <div>
                  <h3 style={{ margin: "0 0 8px", fontSize: "20px", fontWeight: 700 }}>
                    zero react rerenders
                  </h3>
                  <p style={{ margin: 0, fontSize: "15px", lineHeight: "24px" }}>
                    Mutable runtime state lives inside a single <code>requestAnimationFrame</code>{" "}
                    loop, keeping your React tree fast.
                  </p>
                </div>
              </div>

              <div className="tilted-card tilt-3">
                <div className="icon-tile white">
                  <PixelIcon name="heart" size={28} color="#E0579C" />
                </div>
                <div>
                  <h3 style={{ margin: "0 0 8px", fontSize: "20px", fontWeight: 700 }}>
                    drop-in sprite packs
                  </h3>
                  <p style={{ margin: 0, fontSize: "15px", lineHeight: "24px" }}>
                    Validate bounds with our CLI, register in one line, and preview instantly in the
                    playground.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PixelSkyline from="#F0F0F0" to="#E0579C" />

      {/* PINK SECTION: LIVE PLAYGROUND + ENGINE ACCORDION */}
      <section id="playground-anchor" className="bg-pink pink-section">
        <div className="container">
          <div className="split-header">
            <div>
              <div className="eyebrow" style={{ color: "var(--color-ink)" }}>
                interactive lab
              </div>
              <h2 className="section-h2">playground</h2>
            </div>
            <p className="section-lead">
              Switch critters, toggle follow/wander/static modes, preview signature attacks, and
              copy ready-to-paste React code.
            </p>
          </div>

          <div style={{ marginTop: "48px" }}>
            <PlaygroundPanel
              selectedCharacterId={selectedCharacterId}
              onSelectCharacterId={onSelectCharacterId}
            />
          </div>

          <div className="accordion-list">
            {ENGINE_FEATURES.map((row) => {
              const isOpen = openRow === row.num;
              return (
                <div key={row.num} className={`accordion-row ${isOpen ? "is-open" : ""}`}>
                  <div className="accordion-main">
                    <span className="accordion-num">{row.num}</span>
                    <span className="accordion-title">{row.title}</span>
                    <span className="accordion-desc accordion-desc-desktop">{row.desc}</span>
                    <button
                      type="button"
                      className="accordion-toggle"
                      aria-expanded={isOpen}
                      aria-label={`Toggle ${row.title}`}
                      onClick={() => setOpenRow(isOpen ? null : row.num)}
                    >
                      <PixelIcon name={isOpen ? "close" : "plus"} size={20} color="currentColor" />
                    </button>
                  </div>
                  {isOpen && (
                    <div className="accordion-extra">
                      <p className="accordion-desc accordion-desc-mobile">{row.desc}</p>
                      <div className="chip-row">
                        {row.chips.map((c) => (
                          <span key={c} className="px-chip">
                            {c}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="px-text-link"
                        onClick={() => onNavigate("docs")}
                      >
                        <span className="underline">read docs</span>
                        <PixelIcon name="arrow-right" size={18} color="currentColor" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PixelSkyline from="#E0579C" to="#F0F0F0" flip />

      {/* STAGGERED SHOWCASE CARDS ("BUILT FOR") */}
      <section className="bg-light audience-section">
        <div className="container">
          <div className="centered-header">
            <div className="eyebrow">where critters live</div>
            <h2 className="section-h2">built for</h2>
            <p className="section-lead">
              Whatever you are shipping on the web, a tiny pixel companion makes visitors smile.
            </p>
          </div>

          <div className="audience-grid">
            <div className="audience-col-0">
              <div className="audience-card">
                <div className="audience-sprite">
                  <SpritePreview character={batman} animation="capeFlourish" frameIndex={1} scale={1} />
                </div>
                <div className="audience-card-title">personal portfolios</div>
              </div>
              <p className="audience-desc">
                Give your developer portfolio a memorable companion that greets visitors and rests
                while they read.
              </p>
            </div>

            <div className="audience-col-1">
              <div className="audience-card">
                <div className="audience-sprite">
                  <SpritePreview character={tanjiro} animation="waterBreathing" frameIndex={2} scale={1} />
                </div>
                <div className="audience-card-title">open-source docs</div>
              </div>
              <p className="audience-desc">
                Turn dry documentation sites into playful interactive spaces without slowing down
                page navigation.
              </p>
            </div>

            <div className="audience-col-2">
              <div className="audience-card">
                <div className="audience-sprite">
                  <SpritePreview character={luffy} animation="gumGumPistol" frameIndex={2} scale={1} />
                </div>
                <div className="audience-card-title">indie web apps</div>
              </div>
              <p className="audience-desc">
                Celebrate easter eggs, loading screens, and playful dashboards with lightweight
                Canvas 2D sprites.
              </p>
            </div>

            <div className="audience-col-3">
              <div className="audience-card">
                <div className="audience-sprite">
                  <SpritePreview character={guts} animation="cleave" frameIndex={4} scale={1} />
                </div>
                <div className="audience-card-title">custom sprite packs</div>
              </div>
              <p className="audience-desc">
                Bring your own pixel art, validate frames with our CLI, and share new critters with
                the community.
              </p>
            </div>
          </div>
        </div>
      </section>

      <PixelSkyline from="#F0F0F0" to="#141414" />

      {/* DARK SECTION: HOW IT WORKS (user installation & integration journey) */}
      <section className="bg-dark process-section">
        <div className="container">
          <div className="eyebrow">how it works</div>
          <h2 className="section-h2" style={{ color: "var(--color-surface)" }}>
            zero to <span style={{ color: "var(--color-green)" }}>critter</span>
          </h2>
          <p className="section-lead" style={{ color: "var(--color-on-dark)", maxWidth: "560px" }}>
            Pick a companion, drop in one React component, and give your website a little life.
          </p>

          <div className="level-grid">
            <article className="level-card">
              <div className="level-top">
                <span className="level-num">step 01</span>
                <span className="level-stage">01 / install</span>
              </div>
              <div className="level-visual level-visual-code">
                <pre className="level-snippet">
                  <code>{`$ npm install cursor-critters\n# pnpm add cursor-critters`}</code>
                </pre>
              </div>
              <h3 className="level-title">install the package</h3>
              <p className="level-body">
                Add CursorCritters to your React project with a single command using npm or pnpm.
              </p>
            </article>

            <article className="level-card">
              <div className="level-top">
                <span className="level-num">step 02</span>
                <span className="level-stage">02 / choose</span>
              </div>
              <div className="level-visual level-visual-picker">
                <div className="level-tile">
                  <SpritePreview character={oneko} animation="alert" scale={2} />
                </div>
                <code className="level-prop-pill">character=&quot;oneko&quot;</code>
              </div>
              <h3 className="level-title">pick your companion</h3>
              <p className="level-body">
                Browse the gallery, pick a critter you love, and grab its registered character ID.
              </p>
            </article>

            <article className="level-card">
              <div className="level-top">
                <span className="level-num">step 03</span>
                <span className="level-stage">03 / integrate</span>
              </div>
              <div className="level-visual level-visual-code">
                <pre className="level-snippet">
                  <code>{`import { CursorCharacter }\n  from "cursor-critters";\n\n<CursorCharacter\n  character="oneko"\n  behavior="follow"\n/>`}</code>
                </pre>
              </div>
              <h3 className="level-title">drop it into react</h3>
              <p className="level-body">
                Render <code>CursorCharacter</code> anywhere in your app as a non-blocking Canvas 2D
                overlay.
              </p>
            </article>

            <article className="level-card">
              <div className="level-top">
                <span className="level-num">step 04</span>
                <span className="level-stage">04 / customize</span>
              </div>
              <div className="level-visual level-visual-tune">
                <div className="level-tune-head">
                  <div className="level-tile level-tile-sm">
                    <SpritePreview character={pikachu} animation="happyWave" scale={0.95} />
                  </div>
                  <div className="level-modes">follow · wander · static</div>
                </div>
                <div className="level-props-row">
                  <code className="level-prop-pill">behavior=&quot;follow&quot;</code>
                  <code className="level-prop-pill">speed=&#123;1.3&#125;</code>
                  <code className="level-prop-pill">scale=&#123;1.5&#125;</code>
                </div>
              </div>
              <h3 className="level-title">tune the personality</h3>
              <p className="level-body">
                Switch between follow, wander, or static modes and dial in speed, scale, and idle
                timing.
              </p>
            </article>
          </div>
        </div>
      </section>

      <PixelSkyline from="#141414" to="#F0F0F0" flip />

      {/* CHARACTER ROSTER / GALLERY */}
      <CharacterRosterSection onSelectForPlayground={onSelectForPlayground} />

      <PixelSkyline from="#F0F0F0" to="#E0579C" />

      {/* SPONSORS (inspired by florii.art) */}
      <SponsorsSection />

      <PixelSkyline from="#E0579C" to="#141414" flip />
    </>
  );
}
