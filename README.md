# Soirette

The website for Soirette Patisserie, Boulangerie & Cafe, Shop 1, New Happy Homes CHS, Tilak Road, near Khau Galli, Ghatkopar East, Mumbai.

A one-page React site:

- **Hero.** An assorted box of six real Soirette bakes, seen from above, each in a pleated paper liner. The lid lifts off as the page loads. Scrolling puts it back on and sends the closed box up to the header.
- **The big box.** Clicking any bake, in the hero or on the counter, opens a patisserie box across the page. It grows from what you clicked, its ribboned lid swings back on the hinge, and closing runs it all in reverse.
- **The box bar.** The header holds a row of outlined shapes. Adding an item sends a small version of it, cut to its own shape (a crescent croissant, a cheesecake wedge, a tin), flying across the page into the next empty slot.
- **Opening.** On a visitor's first view in a session, an indigo lid with the Soirette seal counts to 100, then swings up on its hinge and the hero plays. The hero box tilts in 3D with the mouse.
- **The counter, in colour.** Six bakes, each on a full screen in its own colour: custard for the cheesecake, cocoa for the Matilda cake, Biscoff caramel, blueberry, indigo for the croissant, sage for the avocado toast. Scrolling sweeps the next colour in from the right while its plate rolls in and pushes the last one out to the left.
- **Your box, in 3D.** A cream patisserie box built in Three.js sits on the indigo. Its lid opens as you scroll to it, it turns a little with the mouse, and each thing you add drops into the next paper liner with its photograph on top. Six quick-add buttons sit beside it, with the order slip as a receipt.
- **Footer.** Cocoa, with the six plates tumbling onto its top edge.
- **The colour comes back at noon.** A slider with the same photograph in black and white and in colour. It ties into the noon opening time.
- **The whole menu.** All 52 items with prices, a section index that follows you, and a photograph that trails the pointer.
- **Ordering and reserving.** The box goes to the café as one itemised WhatsApp message with a total. The table form writes the reservation message for you.
- **Type and modes.** Bodoni Moda over Switzer, in ecru and indigo, with light and dark modes. Every animation turns off for visitors who ask their device for less motion.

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
| The big box (open and close) | `src/components/GiftBox.jsx` |
| Box bar and the flights | `src/components/BoxBar.jsx`, `src/lib/shapes.js` |
| Sections | `src/components/*.jsx` |
| Styles (Hallmark's Loom theme) | `src/styles/` |
| The 3D box (Three.js, loaded only when the section is near) | `src/components/Box3D.jsx` |
| The colour counter | `src/components/Flavours.jsx` |
| The opening lid | `src/components/Loader.jsx` |

## Before it goes live

- **Photographs.** The photos are freely licensed stand-ins from Wikimedia Commons, credited in the footer. Replace each `at` entry in `src/data/photos.js` with Soirette's own pictures.
- **Prices.** These are the café's Zomato listing as of 17 Dec 2026, with 5% GST added. Check them against the counter.
- **Phone number.** The WhatsApp number comes from the café's Google listing (099204 56669). Zomato shows +91 98202 85559, so confirm which one takes WhatsApp orders.

Built with Hallmark (design system and checks), unslop (copy pass), Three.js, GSAP and Lenis.
