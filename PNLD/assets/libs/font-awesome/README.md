# Font Awesome 6.6.0 - Local Copy

This directory contains a local, minified copy of Font Awesome 6.6.0.

## Files included:

- `all.min.css` - Minified CSS file containing all Font Awesome styles
- `all.min.js` - Minified JavaScript file for dynamic icon loading
- `webfonts/` - Directory containing the web font files:
  - `fa-solid-900.woff2` - Solid icons font (WOFF2 format)
  - `fa-regular-400.woff2` - Regular icons font (WOFF2 format)
  - `fa-brands-400.woff2` - Brand icons font (WOFF2 format)

## Usage:

To use the local copy instead of the CDN, replace the CDN links in your HTML files:

**Replace:**
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.6.0/js/all.min.js"></script>
```

**With:**
```html
<link rel="stylesheet" href="assets/libs/font-awesome/all.min.css">
<script src="assets/libs/font-awesome/all.min.js"></script>
```

## Benefits:

- Faster loading (no external requests)
- Works offline
- Better privacy (no external tracking)
- More reliable (no dependency on external CDN)

Downloaded on: September 17, 2025
