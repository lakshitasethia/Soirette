# Soirette

The website for Soirette Patisserie, Boulangerie & Cafe, Shop 1, New Happy Homes CHS, Tilak Road, near Khau Galli, Ghatkopar East, Mumbai.

A one-page React site:

- **Hero.** The croissant opens from its column to the full screen as you scroll.
- **The counter.** Six bakes slide past right to left while the section is pinned. Each one opens into a full panel and closes back into its card.
- **Your box.** A line drawing of patisserie boxes lifts its lids, beside the order as the café will read it.
- **The whole menu.** All 52 items with prices. The section index follows you as you scroll, and a photograph trails the pointer over each dish.
- **Ordering and reserving.** The box, with prices and a total, goes to the café as one WhatsApp message. The table form writes the reservation message for you.
- **Light and dark.** The page has both modes. Every animation turns off for visitors who ask their device for less motion.

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/, ready for any host
```

## Where things live

| What | File |
| --- | --- |
| Menu, prices, the six counter bakes | `src/data/menu.js` |
| Photographs and their credits | `src/data/photos.js` |
| WhatsApp number, map links | `src/lib/site.js` |
| Box state and the WhatsApp message | `src/lib/order.jsx` |
| GSAP, ScrollTrigger, Flip, SplitText, Lenis | `src/lib/motion.js` |
| Sections | `src/components/*.jsx` |
| Styles (Hallmark's Loom theme) | `src/styles/` |
| Box drawing (Hairline engine, unchanged) | `public/hairline/` |

## Before it goes live

- **Photographs.** The photos are freely licensed stand-ins from Wikimedia Commons, credited in the footer. Replace each `at` entry in `src/data/photos.js` with Soirette's own pictures.
- **Prices.** These are the café's Zomato listing as of 17 Dec 2026, with 5% GST added. Check them against the counter.
- **Phone number.** The WhatsApp number comes from the café's Google listing (099204 56669). Zomato shows +91 98202 85559, so confirm which one takes WhatsApp orders.

Built with Hallmark (design system and checks), Hairline (the box drawing), unslop (copy pass), GSAP and Lenis.
