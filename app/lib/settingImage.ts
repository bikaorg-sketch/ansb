/** Image settings come back as a URL string (or an object with a url). */
export function settingImage(value: unknown): string | undefined {
  if (typeof value === 'string') return value.trim() || undefined;
  if (value && typeof value === 'object') {
    const o = value as { url?: unknown; src?: unknown };
    const v = o.url ?? o.src;
    if (typeof v === 'string') return v.trim() || undefined;
  }
  return undefined;
}