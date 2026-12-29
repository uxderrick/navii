/**
 * Public types for the Navii avatar engine.
 *
 * AvatarSpec is the resolved description of an individual avatar — a tuple of
 * part IDs derived from the seed. The renderer turns it into SVG markup.
 */

export interface Palette {
  id: string;
  bodyFrom: string;
  bodyTo: string;
  accent: string;
  ink: string;
  blush: string;
}

export type BaseBodyId =
  | 'orb' | 'tall' | 'squat' | 'pear' | 'pebble'
  | 'dumpling' | 'taro' | 'wisp';

export type BodyShapeId = BaseBodyId | 'squircle'
  // Halloween pack-only bodies (kept out of base BODY_IDS to preserve seeds)
  | 'pumpkin' | 'ghost' | 'skullHead'
  // Accra Gallery pack-only bodies
  | 'galleryPlaque' | 'softShield' | 'wovenTile' | 'medallion'
  // Lagos Danfo pack-only bodies
  | 'busBadge' | 'routePlaque' | 'signTile'
  // Nairobi Matatu pack-only bodies
  | 'matatuBadge' | 'routeSticker' | 'cityPlaque' | 'angledSignTile'
  // Command Center pack-only bodies
  | 'dashboardCard' | 'metricTile' | 'appWindow' | 'alertPill';
export type EyeStyleId =
  | 'round' | 'wide' | 'squint' | 'wink' | 'sleepy' | 'star'
  | 'heart' | 'oval' | 'dot' | 'cross';
export type MouthStyleId =
  | 'smile' | 'grin' | 'open' | 'flat' | 'smirk' | 'awe'
  | 'tongue' | 'tooth' | 'wave' | 'dot'
  // Halloween pack-only mouths
  | 'jagged' | 'fangs';
export type AntennaStyleId = 'none' | 'classic' | 'curl' | 'double' | 'spike';
export type AccessoryId =
  | 'none' | 'blush' | 'freckles' | 'sparkle'
  | 'glasses' | 'eyepatch' | 'mole' | 'earring'
  // Accra Gallery pack-only accessories
  | 'goldHoop' | 'blackStarPin'
  // Lagos Danfo pack-only accessories
  | 'yellowGlasses' | 'greenPin' | 'routeDot'
  // Nairobi Matatu pack-only accessories
  | 'brightGlasses' | 'kenyaPin' | 'matatuMark'
  // Command Center pack-only accessories
  | 'statusDot' | 'cursorPointer' | 'sparklineBadge' | 'integrationBadge' | 'successCheck';
export type BackgroundId = 'none' | 'solid' | 'ring';
export type TopperId =
  | 'none' | 'ears' | 'roundEars' | 'horn' | 'horns' | 'tuft' | 'cap' | 'leaf'
  | 'headband' | 'halo' | 'crown' | 'antlers'
  | 'bob' | 'bun' | 'ponytail'
  // Halloween pack-only toppers
  | 'witchHat' | 'pumpkinStem' | 'ghostSheet'
  // Accra Gallery pack-only toppers
  | 'textileBand' | 'geometricCap' | 'galleryWrap'
  // Lagos Danfo pack-only toppers
  | 'danfoRoofStripe' | 'naijaBand' | 'routeCap'
  // Nairobi Matatu pack-only toppers
  | 'neonRouteBand' | 'shukaGridBand' | 'stickerCap'
  // Command Center pack-only toppers
  | 'browserTabs' | 'commandBar' | 'notificationChip' | 'chartHeader';
export type OutfitId =
  | 'none' | 'collar' | 'scarf' | 'bowtie' | 'sunflower' | 'necklace' | 'tie'
  // Accra Gallery pack-only outfits
  | 'patternedCollar'
  // Lagos Danfo pack-only outfits
  | 'roadStripeCollar' | 'flagCollar' | 'yellowTrimNecklace'
  // Nairobi Matatu pack-only outfits
  | 'shukaCheckCollar' | 'neonTrimCollar' | 'routeStripeNecklace'
  // Command Center pack-only outfits
  | 'dataCollar' | 'pipelineBand' | 'connectorNecklace';

/**
 * Optional style hint used to bias seeded picks toward a gender expression.
 *
 * The pack defines a mapping for each value (outfit + accessory + topper
 * subsets). When set, those subsets intersect with the pack's normal picks.
 * `neutral` is the default fallback when a pack lacks a specific mapping.
 *
 * Packs that don't declare styleHints simply ignore this option.
 */
export type StyleHint = 'masc' | 'femme' | 'neutral';

/**
 * Expression overlay for the seed flow. Overrides the seed-derived `eyes` +
 * `mouth` selections with a curated pair that conveys a specific mood.
 *
 * Same seed + same mood = same avatar. Different mood = same body, different
 * face. Pack pick constraints on eyes/mouth are bypassed by design — the
 * mood IS the override, so Office + `happy` legitimately produces wide eyes
 * even though Office normally restricts to dot/sleepy/squint.
 *
 * `neutral` (or undefined) leaves picks seed-derived (current behavior).
 */
export type MoodId = 'neutral' | 'happy' | 'serious' | 'sleepy' | 'wink';

export interface AvatarSpec {
  classicIdentity?: boolean;
  /** Approved artwork key, never the raw job title. */
  profession?: import('./packs/professions.js').Profession;
  seed: string;
  palette: Palette;
  body: BodyShapeId;
  eyes: EyeStyleId;
  mouth: MouthStyleId;
  antenna: AntennaStyleId;
  accessory: AccessoryId;
  background: BackgroundId;
  topper: TopperId;
  outfit: OutfitId;

  // Continuous tweaks — extend the 1.4M discrete combos toward unbounded.
  /** Hue rotation applied to body fill via SVG feColorMatrix. Degrees, signed. */
  hueShift: number;
  /** Uniform scale on body group. ~0.92 to 1.08. */
  bodyScale: number;
  /** Adjustment to anchor.eyeOffset (px in viewBox units). Signed. */
  eyeGapShift: number;
  /** Multiplier on mouth span. ~0.85 to 1.15. */
  mouthCurveScale: number;
  /** Antenna rotation in degrees. Signed. */
  antennaTilt: number;

  /**
   * Flat render mode — when true, body uses solid fill (no radial gradient),
   * no sheen, no ground shadow. Used by packs that want a 2D editorial look
   * (Office ID-badge, etc.). Set by `selectAvatar` from pack flags.
   */
  flat?: boolean;
  /**
   * Override background paint — when set, render emits an opaque full-bleed
   * rect of this color and skips the seeded background id. Used by packs to
   * force a specific plate (e.g. Office → pure white).
   */
  bgColor?: string;
  /**
   * Multiplier on the stroke width of face features (eyes, mouth, glasses
   * accessory lines). Default = 1 (baseline 1.7-1.8 px in viewBox units).
   * Packs like Office bump to ~1.4 for bolder editorial face features.
   */
  featureStroke?: number;
  /**
   * When true, body silhouette gets a soft outer glow halo (Gaussian blur
   * behind the sharp body). Used by Neon for cyberpunk signage feel.
   */
  glow?: boolean;
  /** Alternate pack-specific render pipeline. */
  renderMode?: 'workspace-glyph';
  /** Foreground center and scale in the 100-unit viewBox, independent of the background. */
  mascotFrame?: { x: number; y: number; scale: number };
}

export interface AvatarOptions {
  /** Output canvas size in px. SVG renders at viewBox 100x100; width/height attrs scale it. */
  size?: number;
  /** Override background. By default the seed picks. */
  background?: BackgroundId | { color: string };
  /** Override palette id (forces a specific color family). */
  paletteId?: string;
  /**
   * Inject a fully custom palette object (overrides `paletteId`). Useful for
   * brand palettes derived at runtime — the avatar still picks deterministic
   * parts from the seed but renders in your custom colors.
   */
  palette?: Palette;
  /**
   * Enable themed packs (premium content). Pack ids resolve against the
   * built-in registry; unknown ids are silently skipped. When packs are
   * enabled their palettes + (future) parts merge into the selection pool,
   * so the same seed renders differently from the base pool.
   *
   * Empty/undefined → base pool only (preserves existing seed outputs).
   */
  packs?: readonly string[];
  /** Job title or role slug. A nonblank title enables the professions pack. */
  job?: string;
  /** Optional base parts for a job or the professions pack. Explicit eyes and mouth override mood. */
  professionParts?: {
    /** Keep the Classic seed's appearance underneath the job gear. */
    classic?: boolean;
    body?: BaseBodyId;
    eyes?: EyeStyleId;
    mouth?: Exclude<MouthStyleId, 'jagged' | 'fangs'>;
    accessory?: 'none' | 'blush' | 'freckles' | 'sparkle' | 'glasses' | 'eyepatch' | 'mole';
  };
  /**
   * Bias seeded picks toward a gender expression (`masc` | `femme` | `neutral`).
   * Only takes effect when an enabled pack defines `styleHints` for the value.
   * Determinism preserved: same seed + same style = same output.
   */
  style?: StyleHint;
  /**
   * Expression overlay. Overrides seed-derived eyes + mouth with a curated
   * pair conveying a specific mood (happy / serious / sleepy / wink). Same
   * seed + mood = same avatar; different moods on the same seed share body,
   * palette, topper, etc. Bypasses pack pick constraints on eyes/mouth.
   */
  mood?: MoodId;
  /** Add `role="img"` and `aria-label`. */
  title?: string;
  /** Emit idle animations (float, blink, antenna pulse, sparkle twinkle). Default false. */
  animated?: boolean;
  /**
   * Opaque circular background behind the avatar (clipped to disc).
   * Examples: `'#ffffff'`, `'#0b0b0c'`, `'auto'` (palette accent).
   * When set, avatar renders as a filled tile rather than a transparent figure.
   */
  tileBg?: string;
}
