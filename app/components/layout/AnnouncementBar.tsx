import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';

/** Top announcement strip, driven by the show_announcement_bar / announcement_text settings. */
export function AnnouncementBar() {
  const { theme } = useTwilight();
  const s = (theme?.settings ?? {}) as Record<string, unknown>;
  const text = typeof s.announcement_text === 'string' ? s.announcement_text.trim() : '';
  if (s.show_announcement_bar === false || !text) return null;

  // Inline styles so the bar paints with the critical CSS and causes no layout shift.
  return (
    <div
      data-testid="announcement-bar"
      style={{
        background: 'var(--color-primary)',
        color: 'var(--color-primary-reverse)',
        padding: '8px 16px',
        textAlign: 'center',
        fontSize: 14,
        lineHeight: '20px',
      }}
    >
      {text}
    </div>
  );
}