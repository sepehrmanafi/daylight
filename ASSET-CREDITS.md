# Asset credits

## Original assets
- `public/images/studio.jpg`: AI-generated editorial studio image created for this app.
- `public/images/daisies.jpg`: AI-generated original botanical image created for this app.
- Daylight wordmark treatment, sun app icon, smiley-flower SVGs, shapes, and layouts: created for this app.

- `public/images/focus-sculpture.jpg`: original AI-generated lavender/yellow/pink 3D still life, used on mobile Home and first-run setup.
- `public/images/mindful-morning.jpg`: original AI-generated sun-and-hills illustration, used for journal, rituals and empty states.
- `public/images/slow-moments.jpg`: original AI-generated editorial journaling illustration, used in the personal space.
- Mobile task mini-art and five mood-face SVGs: drawn in code for this app. The user's reference screenshots guided color, composition and material; no screenshot UI is embedded in the app.

## Photographic references
Downloaded and bundled locally so the app does not depend on external image hosts at runtime:
- `desk.jpg`: https://images.unsplash.com/photo-1497215728101-856f4ea42174
- `coast.jpg` (used as “Lakeside”): https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1
- `architecture.jpg`: https://images.unsplash.com/photo-1511818966892-d7d671e672a2
- `forest.jpg`: https://images.unsplash.com/photo-1441974231531-c6227db76b6e
- `books.jpg`: https://images.unsplash.com/photo-1495446815901-a7297e633e8d

## Project covers (phone, added this round)
Free-to-use photos from Pexels and Unsplash, resized for the app. No people in any of them:
- `public/images/project-work.jpg`: https://www.pexels.com/photo/laptop-on-a-desk-5710687 (Pexels License)
- `public/images/project-personal.jpg`: https://www.pexels.com/photo/cozy-living-room-with-sunlit-indoor-plants-34772398 (Pexels License)
- `public/images/project-travel.jpg`: https://unsplash.com/photos/golden-hour-illuminates-rocky-coastline-with-crashing-waves-9jTkTV7E51I (Unsplash License)
- `public/images/project-wellbeing.jpg`: https://www.pexels.com/photo/peaceful-reflections-at-sunrise-over-lake-29777828/ (Pexels License)
- `public/images/project-learning.jpg`: https://www.pexels.com/photo/open-book-in-sunlight-on-wooden-table-32414345/ (Pexels License)
- `public/images/project-creative.jpg`: https://www.pexels.com/photo/painting-tools-on-table-4348396 (Pexels License)

Review the Pexels and Unsplash licenses before wide distribution.

Unsplash images were obtained from their image CDN. Review the Unsplash license and any applicable third-party rights for your intended distribution. The image-search daisy reference used during exploration was replaced with an original generated asset in the final release; watermarked stock search results were not used.

## Fonts and icons
- DM Sans, by Colophon Foundry / the DM Sans project, obtained from Google Fonts; SIL Open Font License 1.1.
- Manrope, by Mikhail Sharanda / the Manrope project, obtained from Google Fonts; SIL Open Font License 1.1.
- Lucide React icons: https://lucide.dev — ISC license.

Font license copies are included in `licenses`. Fonts are served locally; there are no calls to Google Fonts from the running app.


## September 22 additions
- `onboard-momentum.jpg`: original AI-generated editorial illustration of a person balancing on a ribbon, created for Daylight; background color harmonized programmatically to the apricot slide.
- `onboard-space.jpg`: original AI-generated editorial illustration of a person journaling in an armchair; background color harmonized to the pink slide.
- The large expressive mood face is an original inline SVG with code-driven eye/mouth geometry.
- Glass material and interaction starting point: user-supplied `liqid glass.html`, archived unchanged in `references`. Its third-party icon URLs and Tailwind CDN are not used at runtime; the app keeps its existing locally bundled Lucide icons.
- The uploaded phone screenshots were used as visual direction, not pasted into the interface or recreated pixel-for-pixel.
