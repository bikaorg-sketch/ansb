import { describe, it, expect } from 'vitest';
import {
  isDarkColor,
  settingText,
  shadeColor,
  themeColor,
  themeNumber,
  themeVarsCss,
} from '../../app/lib/themeColors';

describe('settingText', () => {
  it('reads a value, or the first option of a dropdown', () => {
    expect(settingText('Tajawal')).toBe('Tajawal');
    expect(settingText([{ value: 'Cairo' }, { value: 'Tajawal' }])).toBe('Cairo');
    expect(settingText(16)).toBe('16');
    expect(settingText(undefined)).toBe('');
  });
});

describe('themeColor', () => {
  it("falls back to the setting's default when the value isn't a hex color", () => {
    expect(themeColor('#B69A73', 'primary_color')).toBe('#B69A73');
    expect(themeColor('red', 'primary_color')).toBe('#30251F');
    expect(themeColor(undefined, 'footer_bg_color')).toBe('#30251F');
  });
});

describe('themeNumber', () => {
  it('reads a number, or the same as a string', () => {
    expect(themeNumber(16, 'font_size_base')).toBe(16);
    expect(themeNumber('20', 'font_size_base')).toBe(20);
    expect(themeNumber(0, 'border_radius')).toBe(0);
  });

  it("is the default, not 0, for a setting the store hasn't saved", () => {
    for (const value of [undefined, null, '', '  ']) {
      expect(themeNumber(value, 'font_size_base')).toBe(16);
      expect(themeNumber(value, 'border_radius')).toBe(8);
    }
    expect(themeNumber('x', 'border_radius')).toBe(8);
  });

  it('stays inside the range twilight.json declares', () => {
    expect(themeNumber(48, 'font_size_base')).toBe(24);
    expect(themeNumber(0, 'font_size_base')).toBe(12);
    expect(themeNumber(-4, 'border_radius')).toBe(0);
    expect(themeNumber(99, 'border_radius')).toBe(24);
    expect(themeNumber(7.6, 'border_radius')).toBe(8);
  });
});

describe('shadeColor', () => {
  it("matches the engine's shades of the store color", () => {
    // What the engine writes to <html> for a #0099e5 store.
    expect(shadeColor('#0099e5', 'black')).toBe('#0082C3');
    expect(shadeColor('#0099e5', 'white')).toBe('#26A8E9');
  });
});

describe('isDarkColor', () => {
  it('tells whether text on a color has to be light', () => {
    expect(isDarkColor('#30251F')).toBe(true);
    expect(isDarkColor('#F4F7F2')).toBe(false);
    expect(isDarkColor('#B69A73')).toBe(false);
    expect(isDarkColor('nonsense')).toBe(false);
  });
});

describe('themeVarsCss', () => {
  it("outranks the engine's inline store color and font, and nothing else needs to", () => {
    const css = themeVarsCss({});

    for (const token of [
      '--color-primary',
      '--color-primary-dark',
      '--color-primary-light',
      '--color-primary-reverse',
      '--font-main',
    ]) {
      expect(css).toMatch(new RegExp(`${token}: [^;]+ !important;`));
    }
    expect(css).toContain('--background-color: #FAF8F4;');
    expect(css.match(/!important/g)).toHaveLength(5);
  });

  it("shades the primary the way the engine shades the store color", () => {
    const css = themeVarsCss({ primary_color: '#0099e5' });

    expect(css).toContain('--color-primary-dark: #0082C3 !important;');
    expect(css).toContain('--color-primary-light: #26A8E9 !important;');
  });

  it('reads the settings, dropdown options included', () => {
    const css = themeVarsCss({
      primary_color: '#112233',
      font_family_ar: [{ value: 'Cairo' }],
      heading_font_weight: '800',
      font_size_base: '18',
      border_radius: 4,
    });

    expect(css).toContain('--color-primary: #112233 !important;');
    expect(css).toContain('family=Cairo:wght@400;500;700;800');
    expect(css).toContain("--font-main: 'Cairo', sans-serif !important;");
    expect(css).toContain('--heading-weight: 800;');
    expect(css).toContain('--font-size-base: 18px;');
    expect(css).toContain('--s-radius: 4px;');
  });

  it("keeps to its options: a font or weight that isn't one is the default", () => {
    const css = themeVarsCss({ font_family_ar: 'Comic Sans', heading_font_weight: '400' });

    expect(css).toContain("--font-main: 'Tajawal', sans-serif !important;");
    expect(css).toContain('family=Tajawal:');
    expect(css).toContain('--heading-weight: 700;');
  });

  it('lets nothing but a color or a number into the stylesheet', () => {
    const css = themeVarsCss({
      primary_color: '#30251F;}body{display:none',
      font_family_ar: "x';}body{display:none",
      border_radius: '8;}body{display:none',
    });

    expect(css).not.toContain('display:none');
  });
});
