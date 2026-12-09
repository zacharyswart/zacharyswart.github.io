# Zachary Swart Portfolio

This is a static site hosted by GitHub Pages. Tailwind CSS is compiled before deployment; GitHub Pages serves the generated stylesheet and does not run the build.

## Build CSS

Install the locked development dependencies and build the stylesheet:

```sh
npm ci
npm run build:css
```

Commit the generated `assets/tailwind.css` with site changes. Rerun the build after changing Tailwind classes in `index.html` or its configuration.

The stylesheet URL includes a version query; bump it when updating the generated styles so returning visitors receive the new button and layout styles.

Work experience cards include workplace photo thumbnails that open in the image viewer. At widths below 768px, the Data Science Internship is selected initially, only the selected card determines the carousel height, and navigation is manual. At wider widths, the carousel reserves room for its tallest card and supports auto-play. Reduced-motion preferences disable slide animations and start auto-play paused.

An explicit Start resumes desktop auto-play even while the controls retain focus or the section is hovered. Further manual navigation restores pause-on-interaction; offscreen content, hidden pages, and the image viewer still suspend playback. Run the carousel regression tests with `node --test tests/experience-autoplay.test.cjs`.

The resume's PDF and DOCX download buttons overlay the preview's top-right corner. They use the same rounded styling and download icon as the hero button, with 44px minimum touch targets. Clicking the preview still opens the sharp original image.

Section headings and selected content gently reveal once as they enter the viewport. Content remains visible without JavaScript or IntersectionObserver, and reduced-motion preferences disable the animation.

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
