import type { ThemeSettings } from '@salla.sa/twilight-theme-engine/types';

/**
 * The Taqaleed identity settings (the `twilight.json` fields from `primary_color`
 * on) as CSS. `ThemeVars` renders {@link themeVarsCss}, and the footer asks
 * whether its background is dark. A setting that is unset, or not of its kind (a
 * color that isn't a hex color, a number that isn't one), falls back to the
 * default `twilight.json` ships with, so one bad value can't break the page.
 */

/** Each setting's default, as `twilight.json` ships it. */
export const THEME_DEFAULTS = {
  primary_color: '#30251F',
  secondary_color: '#B69A73',
  background_color: '#FAF8F4',
  text_color: '#30251F',
  text_muted_color: '#7A6A5E',
  border_color: '#E6DFD3',
  button_text_color: '#FFFFFF',
  footer_bg_color: '#30251F',
  footer_text_color: '#FAF8F4',
  font_family_ar: 'Tajawal',
  heading_font_weight: '700',
  font_size_base: 16,
  border_radius: 8,
} as const;

type Defaults = typeof THEME_DEFAULTS;
export type ColorSetting = {
  [K in keyof Defaults]: Defaults[K] extends `#${string}` ? K : never;
}[keyof Defaults];
export type NumberSetting = { [K in keyof Defaults]: Defaults[K] extends number ? K : never }[keyof Defaults];

/** The Google Fonts query for each `font_family_ar` option. */
const FONTS: Record<string, string> = {
  Tajawal: 'Tajawal:wght@400;500;700;800',
  Cairo: 'Cairo:wght@400;500;700;800',
  'IBM Plex Sans Arabic': 'IBM+Plex+Sans+Arabic:wght@400;500;700',
};

/** Each `heading_font_weight` option. */
const HEADING_WEIGHTS = ['600', '700', '800'];

/** The setting's value as text. A dropdown comes back as `[{ value }]` rather than as the option itself. */
export function settingText(raw: unknown): string {
  const first = Array.isArray(raw) ? raw[0] : raw;
  const value = first && typeof first === 'object' ? (first as { value?: unknown }).value : first;
  return value == null ? '' : String(value);
}

/** `#RGB` or `#RRGGBB` as its channels, else null. */
function channels(hex: string): [number, number, number] | null {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const full = match[1].length === 3 ? [...match[1]].map((c) => c + c).join('') : match[1];
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

const toHex = (rgb: [number, number, number]) =>
  `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('').toUpperCase()}`;

export function themeColor(raw: unknown, id: ColorSetting): string {
  const value = settingText(raw).trim();
  return channels(value) ? value : THEME_DEFAULTS[id];
}

/** Each number setting's range, as `twilight.json` declares it. */
const NUMBER_RANGES: Record<NumberSetting, [min: number, max: number]> = {
  font_size_base: [12, 24],
  border_radius: [0, 24],
};

/** The setting as a whole number inside its range. A setting the store hasn't saved arrives empty, which is the default, not 0. */
export function themeNumber(raw: unknown, id: NumberSetting): number {
  const text = settingText(raw).trim();
  const n = text ? Number(text) : NaN;
  if (!Number.isFinite(n)) return THEME_DEFAULTS[id];
  const [min, max] = NUMBER_RANGES[id];
  return Math.min(max, Math.max(min, Math.round(n)));
}

/**
 * The engine's shades of the store color, which `--color-primary-dark` and
 * `--color-primary-light` hold for it: 15% of the way to black, or to white.
 */
export function shadeColor(hex: string, toward: 'black' | 'white'): string {
  const rgb = channels(hex);
  if (!rgb) return hex;
  const mix = toward === 'black' ? (c: number) => c * 0.85 : (c: number) => c + (255 - c) * 0.15;
  return toHex(rgb.map(mix) as [number, number, number]);
}

/**
 * Whether text on this color should be light: WCAG relative luminance under 0.179,
 * the luminance at which white and black text read equally on it.
 */
export function isDarkColor(hex: string): boolean {
  const rgb = channels(hex);
  if (!rgb) return false;
  const linear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = rgb.map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.179;
}

/**
 * The settings as the `<style>` `ThemeVars` renders: the font's `@import`, then a
 * `:root` block of custom properties for `app.css` and the component styles.
 *
 * The engine sets the store's own color and font (`--color-primary` with its two
 * shades, `--color-primary-reverse`, `--font-main`) as an inline style on
 * `<html>`, and an ordinary rule loses to an inline style. Those five are
 * `!important`, the one thing above it; every other property here is ours alone.
 */
export function themeVarsCss(settings: Partial<ThemeSettings> | undefined): string {
  const s = settings ?? {};
  const font = settingText(s.font_family_ar);
  // Only an option's own value: it is both a key of FONTS and a CSS font family.
  const family = Object.hasOwn(FONTS, font) ? font : THEME_DEFAULTS.font_family_ar;
  const weight = settingText(s.heading_font_weight);
  const primary = themeColor(s.primary_color, 'primary_color');

  return `
@import url('https://fonts.googleapis.com/css2?family=${FONTS[family]}&display=swap');
:root {
  --color-primary: ${primary} !important;
  --color-primary-dark: ${shadeColor(primary, 'black')} !important;
  --color-primary-light: ${shadeColor(primary, 'white')} !important;
  --color-primary-reverse: ${themeColor(s.button_text_color, 'button_text_color')} !important;
  --font-main: '${family}', sans-serif !important;
  --secondary-color: ${themeColor(s.secondary_color, 'secondary_color')};
  --background-color: ${themeColor(s.background_color, 'background_color')};
  --text-color: ${themeColor(s.text_color, 'text_color')};
  --text-muted-color: ${themeColor(s.text_muted_color, 'text_muted_color')};
  --border-color: ${themeColor(s.border_color, 'border_color')};
  --footer-bg-color: ${themeColor(s.footer_bg_color, 'footer_bg_color')};
  --footer-text-color: ${themeColor(s.footer_text_color, 'footer_text_color')};
  --font-size-base: ${themeNumber(s.font_size_base, 'font_size_base')}px;
  --s-radius: ${themeNumber(s.border_radius, 'border_radius')}px;
  --heading-weight: ${HEADING_WEIGHTS.includes(weight) ? weight : THEME_DEFAULTS.heading_font_weight};
}`;
}
