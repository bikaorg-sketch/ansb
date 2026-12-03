import type { ThemeSettings } from '@salla.sa/twilight-theme-engine/types';
import { useTheme } from '@salla.sa/twilight-theme-engine/hooks/useTheme';
import { themeVarsCss } from '../lib/themeColors';

/**
 * Writes the Taqaleed identity settings (`twilight.json`) to the page as custom
 * properties (`themeVarsCss`). Rendered inside `<TwilightProvider>`
 * (`__root.tsx`), which `useTheme` reads from.
 */
export function ThemeVars() {
  const { settings } = useTheme();
  return <style dangerouslySetInnerHTML={{ __html: themeVarsCss(settings) }} />;
}
