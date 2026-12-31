# A Little Story

A small, interactive, story-driven personal website built as a single-page static experience.

## How to use

1. Open `index.html` in a browser.
2. For the best experience, use a modern browser (Chrome, Edge, Safari, or Firefox).

No build step, no install, and no server is required.

## Customize the content

All editable text lives in **`content.js`**.

You can change:

- The title and opening text
- Backstory paragraphs
- "Things you probably didn't know" notes
- Questions and playful reactions
- Memory/moment cards
- "About you" prompts
- The goodbye twist
- The final message and New Year wish
- Your name/signature

Tips:

- Keep lines short and natural.
- Use `\n` inside a text string if you want a line break.
- Leave optional text as `""` to hide/soften it.
- If you add or remove items in arrays, the page will update automatically.

## Privacy

- No analytics or tracking.
- No external data submission.
- Optional answers/selections stay only in the browser memory for the current visit.

## Files

- `index.html` — page structure
- `styles.css` — visual styling and responsive layout
- `content.js` — **edit this file for your personal content**
- `app.js` — interactions and rendering logic

## Notes

- The design is mobile-first and responsive.
- Animations respect the `prefers-reduced-motion` system setting.
- If you want to host it, you can upload this folder to any static host (GitHub Pages, Netlify, Vercel static, etc.).
