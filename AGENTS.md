# Zaynco design reference

Use the finished homepage as the visual reference when updating another public page. The live frontend and `src/app/pages/HomePage.tsx` and `src/app/pages/HomePage.css` show the approved patterns. The shared navigation is in `src/app/_shared.tsx` and `src/app/components/NavigationDropdown.css`. The shared footer styles are in `src/app/components/Footer.css`.

## Visual patterns

- Use white page and card surfaces, `#f6f7f9` for subtle section contrast, `#182230` for primary text, `#495569` for supporting copy, and `#dce1e8` for borders. Use solid `#2056ad` for primary actions and `#194589` on hover. Keep the palette flat and rely on spacing and borders for hierarchy.
- Use Plus Jakarta Sans for display headings and Inter for body copy, navigation, and ordinary controls (via `--home-display` and `--home-body`). Keep JetBrains Mono for small labels where the homepage already uses it. Use the existing type scale, keep display tracking no tighter than about -0.026em, and give long headings room to wrap.
- Use an 8px corner radius on rectangular buttons, cards, filters, form fields, and image frames. Use circles for the small icon-only controls that already follow that pattern. Use consistent Lucide outline icons and restrained hover motion.
- Align page content with the shared navbar and footer. The homepage uses a 1280px maximum content width and fluid gutters. Reuse the compact About dropdown, two-column Services menu, and shared footer. Keep submenu descriptions readable and menus usable with a pointer, keyboard, and touch.
- Keep the homepage hero's centered copy and subtle ripple as a reference for its role as an entry page. Choose each interior page's hero height and content hierarchy based on that page's purpose. The process timeline, plus/minus accordion, and two-row testimonial carousel illustrate how to present different kinds of content within the same design.

## Page-by-page workflow

1. Review the current page in the browser and identify its CMS fields, links, and interactions. Keep its content and integrations intact during frontend design work.
2. Establish the hero and section hierarchy first. Apply the homepage style to the page's cards, images, buttons, forms, and other states, using shared components where they fit.
3. Review desktop and mobile layouts, including narrow widths. Check assets, alignment, wrapping, keyboard focus, hover and touch behavior, and reduced-motion settings. For inquiry checks, use mocked submissions in the browser.
4. Run the relevant frontend checks and report any CMS content discrepancies separately for confirmation. Apply the design to the next page when the user asks for it.
