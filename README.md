# Zachary Swart Portfolio

This is a static site hosted by GitHub Pages. Tailwind CSS is compiled before deployment; GitHub Pages serves the generated stylesheet and does not run the build.

## Build CSS

Install the locked development dependencies and build the stylesheet:

```sh
npm ci
npm run build:css
```

Commit the generated `assets/tailwind.css` with site changes. Rerun the build after changing Tailwind classes in `index.html` or its configuration.

Work experience cards include workplace photo thumbnails that open in the image viewer. At widths below 768px, the Data Science Internship is selected initially, only the selected card determines the carousel height, and navigation is manual. At wider widths, the carousel reserves room for its tallest card and supports auto-play. Reduced-motion preferences disable slide animations and start auto-play paused.

The Databricks, GitHub, GitHub Copilot, ChatGPT, Claude, and Gemini icons come from [Simple Icons](https://simpleicons.org/), released under CC0. Brand names and logos remain subject to their owners' trademark policies.

The VS Code, Xcode, and MySQL icons come from [Devicon](https://github.com/devicons/devicon) under the MIT license; see `images/logos/DEVICON-LICENSE`. The Power BI icon comes from [vscode-icons](https://github.com/vscode-icons/vscode-icons) under the MIT license; see `images/logos/VSCODE-ICONS-LICENSE`.
