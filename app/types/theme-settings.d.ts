import '@salla.sa/twilight-theme-engine/types';

// The Taqaleed identity settings: the `twilight.json` fields from `primary_color`
// on. The engine types only the platform's own settings, so `theme.settings`
// wouldn't know these without the augmentation below. A dropdown arrives as
// `[{ value }]` or as the option itself, like `product_card_img_ratio`.
declare module '@salla.sa/twilight-theme-engine/types' {
  interface ThemeSettings {
    primary_color?: string;
    secondary_color?: string;
    background_color?: string;
    text_color?: string;
    text_muted_color?: string;
    border_color?: string;
    button_text_color?: string;
    footer_bg_color?: string;
    footer_text_color?: string;
    font_family_ar?: string | { value?: string }[];
    heading_font_weight?: string | { value?: string }[];
    font_size_base?: number | string;
    border_radius?: number | string;
    brand_logo?: string;
    show_sadu_pattern?: boolean;
    show_announcement_bar?: boolean;
    announcement_text?: string;
  }
}
