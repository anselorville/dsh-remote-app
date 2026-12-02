export type ColorScheme = 'light' | 'dark'

export type ThemePreference = 'system' | ColorScheme

export type TypographyDensity = 'standard' | 'compact'

export type ActivityDockMode = 'compact' | 'cards' | 'hidden'

export type DrawerLayoutMode = 'compact' | 'classic'

export function isTypographyDensity(value: unknown): value is TypographyDensity {
  return value === 'standard' || value === 'compact'
}

export function isActivityDockMode(value: unknown): value is ActivityDockMode {
  return value === 'compact' || value === 'cards' || value === 'hidden'
}

export function isDrawerLayoutMode(value: unknown): value is DrawerLayoutMode {
  return value === 'compact' || value === 'classic'
}

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark'
}

export function resolveColorScheme(
  preference: ThemePreference,
  systemScheme: ColorScheme | null | undefined,
): ColorScheme {
  if (preference === 'light' || preference === 'dark') return preference
  return systemScheme === 'dark' ? 'dark' : 'light'
}

export interface ThemeColors {
  /** Page canvas behind cards and grouped lists. */
  background: string
  /** Opaque sheets, inputs and the composer. */
  surface: string
  /** White card fill; alpha applies only to the background, never its children. */
  card: string
  /** Card composited over the canvas, for swipe rows that must hide actions underneath. */
  cardOpaque: string
  /** Pills, pressed rows and other fills drawn on a surface. */
  surfaceStrong: string
  /** Inset grouped lists (settings-style sections) drawn on the canvas. */
  grouped: string
  /** Floating header chips and other controls that hover over content. */
  elevated: string
  ink: string
  /** Long-form prose; a step softer than ink, per the Claude DESIGN.md body tone. */
  body?: string
  muted: string
  subtle: string
  primary: string
  /** Decorative brand mark (the softer clay used for the whale and accents). */
  brand?: string
  primaryPressed: string
  primarySoft: string
  accent: string
  accentSoft: string
  /** High-contrast fill for the main floating call to action (black in light, white in dark). */
  inverse: string
  onInverse: string
  success: string
  successSoft: string
  warning: string
  warningSoft: string
  danger: string
  dangerSoft: string
  border: string
  separator: string
  disabled: string
  white: string
  scrim: string
  modalBackdrop: string
  menuDismiss: string
  shadow: string
  /** Soft neutral user message bubble fill in standard 1:1 chats. */
  userBubble?: string
  /** Subtle nested surface for tool cards and reasoning bodies. */
  toolSurface?: string
  /** Elevated code block body surface and header fill. */
  codeSurface?: string
  codeHeader?: string
  /** Foreground text/icon color drawn on top of `primary`. */
  onPrimary?: string
}

// DeepSeek blue accents on a warm, paper-weight canvas: solid white surfaces sit on
// #F5F4F0 with warm #E5E3DD dividers, so layers read as stacked material, not stickers.
export const lightColors: ThemeColors = {
  background: '#FAF9F5',
  surface: '#FFFDF9',
  card: '#EFE9DE',
  cardOpaque: '#EFE9DE',
  surfaceStrong: '#E6DECE',
  grouped: '#EFE9DE',
  elevated: '#F5EFE4',
  ink: '#141413',
  body: '#3D3D3A',
  muted: '#6B675F',
  subtle: '#A8A296',
  primary: '#A9502F',
  brand: '#CC785C',
  primaryPressed: '#8F4227',
  primarySoft: '#F5E6DF',
  accent: '#A9502F',
  accentSoft: '#F5E6DF',
  inverse: '#141413',
  onInverse: '#FAF9F5',
  success: '#3F7D58',
  successSoft: '#E8F2EB',
  warning: '#96671D',
  warningSoft: '#F8EDD8',
  danger: '#B3463B',
  dangerSoft: '#F9E7E4',
  border: '#E1D8C8',
  separator: '#E8E0D1',
  disabled: '#B0AA9E',
  white: '#FFFFFF',
  scrim: 'rgba(20, 20, 19, 0.36)',
  modalBackdrop: 'rgba(20, 20, 19, 0.44)',
  menuDismiss: 'rgba(20, 20, 19, 0.16)',
  shadow: '#3A2A1C',
  userBubble: '#E8E0CF',
  toolSurface: '#F2ECE0',
  codeSurface: '#F6F2E9',
  codeHeader: '#EDE6D8',
  onPrimary: '#FFFFFF',
}

export const darkColors: ThemeColors = {
  background: '#171614',
  surface: '#201E1B',
  card: '#23211D',
  cardOpaque: '#23211D',
  surfaceStrong: '#2E2B26',
  grouped: '#23211D',
  elevated: '#262420',
  ink: '#F2EEE7',
  body: '#DDD8CF',
  muted: '#ADA69A',
  subtle: '#7C766B',
  primary: '#E08A6C',
  brand: '#E08A6C',
  primaryPressed: '#C97455',
  primarySoft: '#33211A',
  accent: '#E08A6C',
  accentSoft: '#33211A',
  inverse: '#F2EEE7',
  onInverse: '#171614',
  success: '#63B985',
  successSoft: '#16291D',
  warning: '#D3A054',
  warningSoft: '#2E2413',
  danger: '#E2837A',
  dangerSoft: '#2F1817',
  border: '#3A3731',
  separator: '#2F2C27',
  disabled: '#5A554C',
  white: '#FFFFFF',
  scrim: 'rgba(0, 0, 0, 0.55)',
  modalBackdrop: 'rgba(0, 0, 0, 0.62)',
  menuDismiss: 'rgba(0, 0, 0, 0.45)',
  shadow: '#000000',
  userBubble: '#33302A',
  toolSurface: '#1B1A17',
  codeSurface: '#1C1A17',
  codeHeader: '#26231F',
  onPrimary: '#2B130B',
}

export function colorsForScheme(scheme: ColorScheme): ThemeColors {
  return scheme === 'dark' ? darkColors : lightColors
}

export type ChatFontScale = 'sm' | 'md' | 'lg' | 'xl'
export type ChatSpacingScale = 'tight' | 'balanced' | 'relaxed'
export type ChatLetterSpacing = 'normal' | 'wide' | 'wider'
export type ChatAccentPreset = 'deepseek' | 'emerald' | 'violet' | 'amber' | 'graphite'
export type ChatBubbleStyle = 'soft' | 'tinted' | 'solid' | 'minimal'
export type ChatCodeTheme = 'auto' | 'dark' | 'light'

export interface ChatAppearance {
  fontScale: ChatFontScale
  spacingScale: ChatSpacingScale
  letterSpacing: ChatLetterSpacing
  accent: ChatAccentPreset
  bubbleStyle: ChatBubbleStyle
  codeTheme: ChatCodeTheme
}

export const DEFAULT_CHAT_APPEARANCE: ChatAppearance = {
  fontScale: 'md',
  spacingScale: 'balanced',
  letterSpacing: 'wide',
  accent: 'deepseek',
  bubbleStyle: 'soft',
  codeTheme: 'auto',
}

export function isChatFontScale(value: unknown): value is ChatFontScale {
  return value === 'sm' || value === 'md' || value === 'lg' || value === 'xl'
}

export function isChatSpacingScale(value: unknown): value is ChatSpacingScale {
  return value === 'tight' || value === 'balanced' || value === 'relaxed'
}

export function isChatLetterSpacing(value: unknown): value is ChatLetterSpacing {
  return value === 'normal' || value === 'wide' || value === 'wider'
}

export function isChatAccentPreset(value: unknown): value is ChatAccentPreset {
  return value === 'deepseek' || value === 'emerald' || value === 'violet' || value === 'amber' || value === 'graphite'
}

export function isChatBubbleStyle(value: unknown): value is ChatBubbleStyle {
  return value === 'soft' || value === 'tinted' || value === 'solid' || value === 'minimal'
}

export function isChatCodeTheme(value: unknown): value is ChatCodeTheme {
  return value === 'auto' || value === 'dark' || value === 'light'
}

export function normalizeChatAppearance(raw: unknown): ChatAppearance {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ...DEFAULT_CHAT_APPEARANCE }
  }
  const obj = raw as Record<string, unknown>
  return {
    fontScale: isChatFontScale(obj.fontScale) ? obj.fontScale : DEFAULT_CHAT_APPEARANCE.fontScale,
    spacingScale: isChatSpacingScale(obj.spacingScale) ? obj.spacingScale : DEFAULT_CHAT_APPEARANCE.spacingScale,
    letterSpacing: isChatLetterSpacing(obj.letterSpacing) ? obj.letterSpacing : DEFAULT_CHAT_APPEARANCE.letterSpacing,
    accent: isChatAccentPreset(obj.accent) ? obj.accent : DEFAULT_CHAT_APPEARANCE.accent,
    bubbleStyle: isChatBubbleStyle(obj.bubbleStyle) ? obj.bubbleStyle : DEFAULT_CHAT_APPEARANCE.bubbleStyle,
    codeTheme: isChatCodeTheme(obj.codeTheme) ? obj.codeTheme : DEFAULT_CHAT_APPEARANCE.codeTheme,
  }
}

export const CHAT_ACCENT_SWATCHES: Record<ChatAccentPreset, {
  light: { primary: string; primaryPressed: string; primarySoft: string; onPrimary: string }
  dark: { primary: string; primaryPressed: string; primarySoft: string; onPrimary: string }
}> = {
  // The default warm system: sand neutrals with a clay accent. The key keeps
  // its historical name so stored preferences resolve to the same preset.
  deepseek: {
    light: { primary: '#A9502F', primaryPressed: '#8F4227', primarySoft: '#F5E6DF', onPrimary: '#FFFFFF' },
    dark: { primary: '#E08A6C', primaryPressed: '#C97455', primarySoft: '#33211A', onPrimary: '#2B130B' },
  },
  emerald: {
    light: { primary: '#0F766E', primaryPressed: '#115E59', primarySoft: '#E6F4F1', onPrimary: '#FFFFFF' },
    dark: { primary: '#5FB9B0', primaryPressed: '#3E9790', primarySoft: '#17302E', onPrimary: '#06211F' },
  },
  violet: {
    light: { primary: '#6D4AEE', primaryPressed: '#5B39D9', primarySoft: '#F0ECFF', onPrimary: '#FFFFFF' },
    dark: { primary: '#A78BFA', primaryPressed: '#8B5CF6', primarySoft: '#221C3D', onPrimary: '#1B1035' },
  },
  amber: {
    light: { primary: '#B45309', primaryPressed: '#92400E', primarySoft: '#FBEBD4', onPrimary: '#FFFFFF' },
    dark: { primary: '#F0B45C', primaryPressed: '#D99A3F', primarySoft: '#33240E', onPrimary: '#241503' },
  },
  graphite: {
    light: { primary: '#2A2A2D', primaryPressed: '#18181B', primarySoft: '#ECE9E2', onPrimary: '#FFFFFF' },
    dark: { primary: '#E4E4E7', primaryPressed: '#D4D4D8', primarySoft: '#2C2C29', onPrimary: '#171614' },
  },
}

export function resolveThemeColors(scheme: ColorScheme, accent: ChatAccentPreset = 'deepseek'): ThemeColors {
  const base = colorsForScheme(scheme)
  if (accent === 'deepseek') return base
  const swatch = CHAT_ACCENT_SWATCHES[accent][scheme]
  return {
    ...base,
    primary: swatch.primary,
    primaryPressed: swatch.primaryPressed,
    primarySoft: swatch.primarySoft,
    accent: swatch.primary,
    accentSoft: swatch.primarySoft,
    onPrimary: swatch.onPrimary,
  }
}

export interface ChatMetrics {
  bodyFontSize: number
  bodyLineHeight: number
  letterSpacing: number
  codeFontSize: number
  codeLineHeight: number
  inlineCodeFontSize: number
  h1Size: number
  h1LineHeight: number
  h2Size: number
  h2LineHeight: number
  h3Size: number
  h3LineHeight: number
  h4Size: number
  h4LineHeight: number
  paragraphGap: number
  headingTopGap: number
  headingBottomGap: number
  listGap: number
  turnTopGap: number
  turnBottomGap: number
  assistantGap: number
}

export function resolveChatMetrics(
  density: TypographyDensity,
  appearance: ChatAppearance = DEFAULT_CHAT_APPEARANCE,
): ChatMetrics {
  const baseFont = density === 'compact' ? 14.5 : 15.5
  const fontDelta = appearance.fontScale === 'sm' ? -1
    : appearance.fontScale === 'lg' ? 1.5
      : appearance.fontScale === 'xl' ? 3
        : 0
  const bodyFontSize = baseFont + fontDelta
  const lineRatio = appearance.spacingScale === 'tight' ? 1.5
    : appearance.spacingScale === 'relaxed' ? 1.76
      : 1.63
  const bodyLineHeight = Math.round(bodyFontSize * lineRatio)
  const letterSpacing = appearance.letterSpacing === 'normal' ? 0
    : appearance.letterSpacing === 'wider' ? 0.5
      : 0.25

  const codeFontSize = Math.max(11.5, bodyFontSize - 2.5)
  const codeLineHeight = Math.round(codeFontSize * (appearance.spacingScale === 'relaxed' ? 1.58 : appearance.spacingScale === 'tight' ? 1.38 : 1.48))
  const inlineCodeFontSize = Math.max(11.5, bodyFontSize - 2)

  const h1Size = Math.round(bodyFontSize + 6.5)
  const h2Size = Math.round(bodyFontSize + 3.5)
  const h3Size = Math.round(bodyFontSize + 1.5)
  const h4Size = Math.round(bodyFontSize)

  const paragraphGap = appearance.spacingScale === 'tight' ? 6
    : appearance.spacingScale === 'relaxed' ? 14
      : 10
  const listGap = appearance.spacingScale === 'tight' ? 3
    : appearance.spacingScale === 'relaxed' ? 9
      : 6
  const turnTopGap = appearance.spacingScale === 'tight' ? 10
    : appearance.spacingScale === 'relaxed' ? 22
      : 18
  const turnBottomGap = appearance.spacingScale === 'tight' ? 5
    : appearance.spacingScale === 'relaxed' ? 12
      : 8
  const assistantGap = appearance.spacingScale === 'tight' ? 4
    : appearance.spacingScale === 'relaxed' ? 12
      : 8

  return {
    bodyFontSize,
    bodyLineHeight,
    letterSpacing,
    codeFontSize,
    codeLineHeight,
    inlineCodeFontSize,
    h1Size,
    h1LineHeight: Math.round(h1Size * 1.32),
    h2Size,
    h2LineHeight: Math.round(h2Size * 1.34),
    h3Size,
    h3LineHeight: Math.round(h3Size * 1.36),
    h4Size,
    h4LineHeight: Math.round(h4Size * 1.38),
    paragraphGap,
    headingTopGap: paragraphGap + 4,
    headingBottomGap: Math.max(4, paragraphGap - 1),
    listGap,
    turnTopGap,
    turnBottomGap,
    assistantGap,
  }
}

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  /** Grouped lists, cards and sheets. */
  xl: 22,
  /** The composer and other large floating surfaces. */
  xxl: 28,
  pill: 999,
} as const

/**
 * Lift for floating material. `low` grounds cards and the composer on the
 * canvas; `high` is for sheets and panels that sit a full layer above.
 */
export function floatingShadow(colors: { shadow: string }, strength: 'low' | 'high' = 'low') {
  return strength === 'high'
    ? { shadowColor: colors.shadow, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.22, shadowRadius: 32, elevation: 12 }
    : { shadowColor: colors.shadow, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.14, shadowRadius: 16, elevation: 4 }
}

/** Soft brand glow for prominent floating call-to-action pills (e.g. create session). */
export function brandGlowShadow(colors: { primary: string; shadow: string }) {
  return {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 4,
  }
}

export const standardType = {
  hero: { fontSize: 32, lineHeight: 38, fontWeight: '700' as const, letterSpacing: -0.6, includeFontPadding: false },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700' as const, letterSpacing: -0.3, includeFontPadding: false },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '600' as const, includeFontPadding: false },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' as const, includeFontPadding: false },
  bodyStrong: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const, includeFontPadding: false },
  small: { fontSize: 14, lineHeight: 19, fontWeight: '400' as const, includeFontPadding: false },
  smallStrong: { fontSize: 14, lineHeight: 19, fontWeight: '600' as const, includeFontPadding: false },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const, includeFontPadding: false },
} as const

export const compactType = {
  hero: { fontSize: 30, lineHeight: 36, fontWeight: '700' as const, letterSpacing: -0.6, includeFontPadding: false },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' as const, letterSpacing: -0.3, includeFontPadding: false },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '600' as const, includeFontPadding: false },
  body: { fontSize: 15, lineHeight: 20, fontWeight: '400' as const, includeFontPadding: false },
  bodyStrong: { fontSize: 15, lineHeight: 20, fontWeight: '600' as const, includeFontPadding: false },
  small: { fontSize: 13, lineHeight: 17, fontWeight: '400' as const, includeFontPadding: false },
  smallStrong: { fontSize: 13, lineHeight: 17, fontWeight: '600' as const, includeFontPadding: false },
  caption: { fontSize: 11, lineHeight: 15, fontWeight: '500' as const, includeFontPadding: false },
} as const

export function typeForDensity(density: TypographyDensity) {
  return density === 'compact' ? compactType : standardType
}

export const type = standardType
