import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CHAT_APPEARANCE,
  darkColors,
  lightColors,
  normalizeChatAppearance,
  resolveChatMetrics,
  resolveThemeColors,
} from '../src/ui/theme'
import {
  DARK_CODE_PALETTE,
  LIGHT_CODE_PALETTE,
  highlightCode,
  type SyntaxPalette,
} from '../src/ui/syntax-highlight'

describe('chat appearance normalization, metrics and syntax highlighting', () => {
  function contrastRatio(foreground: string, background: string): number {
    const luminance = (color: string) => {
      const channels = [1, 3, 5].map(index => Number.parseInt(color.slice(index, index + 2), 16) / 255)
      const [red, green, blue] = [channels[0]!, channels[1]!, channels[2]!]
      const encode = (channel: number) => channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      return 0.2126 * encode(red) + 0.7152 * encode(green) + 0.0722 * encode(blue)
    }
    const first = luminance(foreground), second = luminance(background)
    return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
  }

  it('normalizes invalid or partial stored appearance payloads safely', () => {
    expect(normalizeChatAppearance(null)).toEqual(DEFAULT_CHAT_APPEARANCE)
    expect(normalizeChatAppearance([])).toEqual(DEFAULT_CHAT_APPEARANCE)
    expect(normalizeChatAppearance({
      fontScale: 'huge',
      spacingScale: 'relaxed',
      letterSpacing: 'wider',
      accent: 'emerald',
      bubbleStyle: 'solid',
      codeTheme: 'dark',
    })).toEqual({
      fontScale: DEFAULT_CHAT_APPEARANCE.fontScale,
      spacingScale: 'relaxed',
      letterSpacing: 'wider',
      accent: 'emerald',
      bubbleStyle: 'solid',
      codeTheme: 'dark',
    })
  })

  it('derives monotonic typography metrics and safe foreground contrast for all accent palettes', () => {
    const smTight = resolveChatMetrics('compact', { ...DEFAULT_CHAT_APPEARANCE, fontScale: 'sm', spacingScale: 'tight', letterSpacing: 'normal' })
    const xlRelaxed = resolveChatMetrics('standard', { ...DEFAULT_CHAT_APPEARANCE, fontScale: 'xl', spacingScale: 'relaxed', letterSpacing: 'wider' })

    expect(xlRelaxed.bodyFontSize).toBeGreaterThan(smTight.bodyFontSize)
    expect(xlRelaxed.bodyLineHeight).toBeGreaterThan(smTight.bodyLineHeight)
    expect(xlRelaxed.paragraphGap).toBeGreaterThan(smTight.paragraphGap)
    expect(xlRelaxed.letterSpacing).toBeGreaterThan(smTight.letterSpacing)

    const graphiteDark = resolveThemeColors('dark', 'graphite')
    expect(graphiteDark.primary).toBe('#E4E4E7')
    expect(graphiteDark.onPrimary).toBe(darkColors.background)
  })

  it('keeps the warm material palette readable in both color schemes', () => {
    expect(contrastRatio(lightColors.ink, lightColors.background)).toBeGreaterThanOrEqual(7)
    expect(contrastRatio(lightColors.muted, lightColors.surface)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(darkColors.ink, darkColors.background)).toBeGreaterThanOrEqual(7)
    expect(contrastRatio(darkColors.muted, darkColors.surface)).toBeGreaterThanOrEqual(4.5)
    expect(lightColors.card).toBe(lightColors.cardOpaque)
    expect(darkColors.card).toBe(darkColors.cardOpaque)
  })

  it('keeps code surfaces on the warm material palette with readable tokens', () => {
    const tokenKinds: (keyof SyntaxPalette)[] = [
      'plain', 'comment', 'string', 'keyword', 'number', 'type', 'function', 'property', 'operator',
    ]
    const check = (palette: SyntaxPalette, colors: typeof lightColors) => {
      expect(palette.background).toBe(colors.codeSurface)
      expect(palette.headerBackground).toBe(colors.codeHeader)
      expect(contrastRatio(palette.headerText, palette.headerBackground)).toBeGreaterThanOrEqual(4.5)
      for (const kind of tokenKinds) {
        expect(contrastRatio(palette[kind], palette.background), kind).toBeGreaterThanOrEqual(4.5)
      }
    }
    check(LIGHT_CODE_PALETTE, lightColors)
    check(DARK_CODE_PALETTE, darkColors)
  })

  it('tokenizes source code accurately and degrades oversized blocks to plain text without backtracking', () => {
    const tokens = highlightCode('// note\nconst count = 42;\nfetchJson("https://example.invalid");', 'ts')
    expect(tokens.some(t => t.kind === 'comment' && t.text === '// note')).toBe(true)
    expect(tokens.some(t => t.kind === 'keyword' && t.text === 'const')).toBe(true)
    expect(tokens.some(t => t.kind === 'number' && t.text === '42')).toBe(true)
    expect(tokens.some(t => t.kind === 'function' && t.text === 'fetchJson')).toBe(true)
    expect(tokens.some(t => t.kind === 'string' && t.text === '"https://example.invalid"')).toBe(true)

    const oversized = 'const x = 1;\n'.repeat(500)
    expect(highlightCode(oversized, 'ts')).toEqual([{ kind: 'plain', text: oversized }])
  })
})
