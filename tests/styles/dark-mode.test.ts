// @vitest-environment node
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import * as sass from 'sass';
import postcss, { type Root } from 'postcss';
import tailwindcss from 'tailwindcss';

const themeRoot = fileURLToPath(new URL('../../', import.meta.url));
const tailwindConfig = createRequire(import.meta.url)(`${themeRoot}tailwind.config.cjs`);

async function compile(file: string): Promise<Root> {
  const { css } = sass.compile(`${themeRoot}app/styles/04-components/${file}`);
  const result = await postcss([
    tailwindcss({ ...tailwindConfig, content: [{ raw: '' }] }),
  ]).process(css, { from: undefined });
  return result.root;
}

function declarations(root: Root, selector: string): Record<string, string> {
  const decls: Record<string, string> = {};
  root.walkRules((rule) => {
    if (rule.selectors.includes(selector)) {
      rule.walkDecls((decl) => {
        decls[decl.prop] = decl.value;
      });
    }
  });
  return decls;
}

describe('dark footer (.store-footer--dark)', () => {
  // The footer's own background/text colors are the theme's `footer_bg_color` /
  // `footer_text_color` settings, set by the Footer component itself
  // (app/components/layout/Footer.tsx) along with the rest of its structure.
  // What's left compiled here is just the one piece still theme-owned: the
  // footer-menu item colors, which depend on the `--stacked` / `--inline`
  // modifier classes this theme's own Footer usage adds. Keyed on the footer's
  // own modifier, which the `footer_is_dark` setting or a dark `footer_bg_color`
  // puts in the SSR'd markup -- not on the engine's `body.footer-is-dark`, which
  // only arrives at hydration.
  it('darkens the footer menu items, not a generic Tailwind shade', async () => {
    const root = await compile('footer.scss');

    const stacked = declarations(
      root,
      '.store-footer--dark .store-footer__menu--stacked .s-menu-footer-item'
    );
    expect(stacked.color).toContain('rgb(255 255 255');

    const inline = declarations(
      root,
      '.store-footer--dark .store-footer__menu--inline .s-menu-footer-item'
    );
    expect(inline.color).toContain('rgb(255 255 255');
    expect(inline['border-color']).toBe('rgb(255 255 255 / 0.1)');
  });

  it("lights up the copyright's store name on hover with the secondary color", async () => {
    const root = await compile('footer.scss');

    // `primary` can be as dark as the footer itself.
    const hover = declarations(root, '.store-footer--dark .copyright-text a:hover');
    expect(hover.color).toBe('var(--secondary-color)');
  });
});

describe('topnav_is_dark (body.topnav-is-dark)', () => {
    it("darkens the header top bar in the store's primary color", async () => {
    const root = await compile('header.scss');

    const topnav = declarations(root, 'body.topnav-is-dark .site-header__topnav');
    expect(topnav['background-color']).toBe('var(--color-primary)'); // Taqaleed brown
    expect(topnav.color).toContain('rgb(209 213 219'); // gray-300
  });

  it('leaves the header bar alone when there is no top bar (lite layout)', async () => {
    const root = await compile('header.scss');

    // The setting is for the top bar only; the lite layout has none, so nothing goes dark.
    let darkensBar = false;
    root.walkRules((rule) => {
      if (rule.selectors.some((s) => s.includes('topnav-is-dark') && s.includes('site-header__bar'))) {
        darkensBar = true;
      }
    });
    expect(darkensBar).toBe(false);
  });
});
