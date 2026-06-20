/**
 * Design-token contract shared by Operator Console (web → CSS variables)
 * and Fan App (native → theme object). Single source of truth per §12.
 *
 * Per-tenant brands override the SAME keys, so cross-app + cross-tenant
 * alignment holds without any component-level branching.
 */

/** Semantic color palette. Every visible color resolves to one of these keys. */
export interface ColorTokens {
  /** Deepest background — "the void". */
  void: string;
  /** Raised surface / card. */
  panel: string;
  /** Primary brand accent. */
  magenta: string;
  /** Secondary cool accent. */
  cyan: string;
  /** Tertiary accent. */
  violet: string;
  /** Highlight / reward accent. */
  gold: string;
  /** Primary foreground text. */
  ivory: string;
  /** Muted foreground / secondary text. */
  muted: string;
}

export interface GradientTokens {
  /** Signature signal gradient (magenta → violet → cyan by default). */
  signal: [string, string, string];
}

export interface TypographyTokens {
  /** Display / headline face. */
  display: string;
  /** Monospace face for telecom/data labels. */
  mono: string;
  /** Body face. */
  body: string;
}

export interface RadiusTokens {
  sm: string;
  md: string;
  lg: string;
  xl: string;
  pill: string;
}

export interface SpaceTokens {
  /** Base spacing unit in px; the scale multiplies from here. */
  unit: number;
  scale: number[];
}

export interface MotionTokens {
  durationFast: number;
  durationBase: number;
  durationSlow: number;
  easingStandard: string;
  easingEmphasized: string;
}

/** A complete, resolvable design theme. */
export interface DesignTokens {
  colors: ColorTokens;
  gradients: GradientTokens;
  typography: TypographyTokens;
  radius: RadiusTokens;
  space: SpaceTokens;
  motion: MotionTokens;
}

/**
 * What a tenant may override (§5 `BrandTokens`). All optional — anything
 * omitted falls back to the base ORBIT theme. Keys mirror {@link DesignTokens}.
 */
export interface BrandTokens {
  logo?: string;
  colors?: Partial<ColorTokens>;
  gradients?: Partial<GradientTokens>;
  typography?: Partial<TypographyTokens>;
  radius?: Partial<RadiusTokens>;
}
