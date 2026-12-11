# Zachary Swart Portfolio

This is a static site hosted by GitHub Pages. Tailwind CSS is compiled before deployment; GitHub Pages serves the generated stylesheet and does not run the build.

## Repository guide

- `index.html` — the website's content, layout, and interactive behavior.
- `images/` — original images and smaller web-ready previews, organized by section.
- `assets/` — the generated stylesheet and downloadable résumés.
- `src/` and `tailwind.config.js` — source and configuration for the stylesheet.
- `scripts/` — utilities for preparing site assets.
- `tests/` — checks for portfolio behavior.
- `docs/` — supporting notes, including the résumé bullet bank.

The repository is named `zacharyswart.github.io` so GitHub Pages can serve the site at the account's root address.

## Build CSS

Install the locked development dependencies and build the stylesheet:

```sh
npm ci
npm run build:css
```

Commit the generated `assets/tailwind.css` with site changes. Rerun the build after changing Tailwind classes in `index.html` or its configuration.

The stylesheet URL includes a version query; bump it when updating the generated styles so returning visitors receive the new button and layout styles.

Work experience is displayed as stacked cards, newest first. Each job shows its logo, position, company, dates, and a “More details” disclosure for highlights; workplace photo thumbnails open in the image viewer.

Projects appear as cards, two columns on wider screens and one column on narrow screens. Each title includes an Excel or Power BI logo. Arrows or a horizontal swipe browse the screenshots, and tapping or clicking an image opens it in the image viewer. Without JavaScript, the full image gallery remains visible.

Life & Adventures uses the same arrow and swipe navigation, with three cards on wider screens and one column on mobile. Photos fill a consistent frame, with individual `object-position` values where needed to keep faces visible. Location links still lead directly to their cards.

The software strip scrolls automatically and can be swiped in either direction; it resumes from the chosen position when released. With reduced motion enabled, it stays still and supports manual scrolling.

On wider screens, the resume's PDF and DOCX download buttons overlay the preview's top-right corner. They use the same rounded styling and download icon as the hero button, with 44px minimum touch targets. The overlay is hidden on mobile; clicking the preview still opens the sharp original image.

The introduction and portrait animate on arrival; section headings, photos, and selected content reveal once as they enter the viewport. Content remains visible without JavaScript or IntersectionObserver, and reduced-motion preferences disable the animation.

Reloading returns to the top of the page. Section links still open directly at their destinations.

## Image previews

The page loads smaller WebP previews from `images/previews/`. Full-size JPEGs remain available through `data-full-src` on images and `data-fullsrc` on gallery buttons, so the image viewer retains the original detail. Images include dimensions to reserve space while loading.

Photo previews use a maximum 560px edge at quality 55; project screenshots use 640px at quality 65. The resume keeps its 1280px-wide, quality-82 preview. Preview URLs include a version query; bump it when changing image compression to refresh cached files.

After replacing or adding JPEGs, regenerate previews on macOS with `sips` and `cwebp` available:

```sh
python3 scripts/build-image-previews.py
```

Use the generated WebP as the image's `src`, keeping the original JPEG as its full-size viewer source. Commit the generated previews; GitHub Pages does not generate them.

The Databricks, GitHub, GitHub Copilot, ChatGPT, Claude, and Gemini icons come from [Simple Icons](https://simpleicons.org/), released under CC0. Brand names and logos remain subject to their owners' trademark policies.

The VS Code, Xcode, and MySQL icons come from [Devicon](https://github.com/devicons/devicon) under the MIT license; see `images/logos/DEVICON-LICENSE`. The Power BI icon comes from [vscode-icons](https://github.com/vscode-icons/vscode-icons) under the MIT license; see `images/logos/VSCODE-ICONS-LICENSE`.
