# Zachary Swart Portfolio

This is a static site hosted by GitHub Pages. Tailwind CSS is compiled before deployment; GitHub Pages serves the generated stylesheet and does not run the build.

## Build CSS

Install the locked development dependencies and build the stylesheet:

```sh
npm ci
npm run build:css
```

Commit the generated `assets/tailwind.css` with site changes. Rerun the build after changing Tailwind classes in `index.html` or its configuration.
