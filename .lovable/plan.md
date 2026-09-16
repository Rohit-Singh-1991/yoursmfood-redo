# YourSMFood — rebuild plan

## What I found in your two repos

- **foodapp-public-html** holds the real app: `index.html` is the whole customer site (one long scrolling page), `admin.html` + `admin.js` is your separate admin panel, `privacy-policy.html`, and an `uploads/` folder of product photos.
- **YourSMFood** (Flutter) is just a mobile shell that opens the website in a webview — no separate app features to recreate.
- Your live product catalogue, categories, offers and orders all live in your existing Firebase/Firestore account. The page falls back to a built-in list of 99 items if the database can't be reached.

## Two things I need from you

1. **The blue logo didn't arrive with your message.** The only logo in the repos is the black-and-gold circle. Please attach the new logo and I'll drop it in. Until then I'll use the existing one so nothing looks broken.
2. **The blue page background** is meant to match that new logo, so I'll pick the exact blue once I can see it. For now I'll use a deep brand blue fading into white.

## Assumption

The **admin panel is not part of this rebuild**. It keeps working exactly as it does today against the same database, and the new site reads from that same data. Say the word if you want it rebuilt too — it's a sizeable second piece of work.

## What gets built

One scrolling home page that mirrors your current site section for section:

```text
sticky header (logo, nav, cart button, hamburger)
search bar
category tiles  ->  offer banners (auto-scrolling)
product grid
hero  ->  reviews  ->  about  ->  delivery areas  ->  contact
footer  +  floating WhatsApp button  +  mobile bottom bar
```

Plus a separate privacy policy page, kept because it's a published URL today.

Behaviour carried over as-is:

- Live product, category and offer loading from your existing database, with the same 99-item fallback list when it's unavailable.
- Search across name, description and category; category filtering.
- Product detail popup with photo, description, price, "Add to Cart" and a "You may also like" strip.
- Slide-out cart: quantity up/down, running total, related-item suggestions, and the name / phone / address form.
- Checkout that reserves the next sequential order number, saves the order to your database, then opens WhatsApp to +91 70658 93906 with the same message format (items, product IDs, total, customer details, live-location request).
- Toast confirmations, favourite hearts, mobile menu, and back-button closing the cart or popup.

## The three visual changes

1. Logo image replaces the emoji/old logo in the header, loader, about box and footer.
2. Product cards get a slightly wider gap so the catalogue breathes, still responsive.
3. Page background becomes blue with a soft white gradient; cards and text move to readable contrast against it. Product card layout, badges and prices stay as they are.

## Technical notes

- TanStack Start + Tailwind + shadcn/ui, already in the project. Home page at `/`, privacy page at `/privacy-policy`.
- Firebase kept as the data source (only the `firebase` package added) so your admin panel and existing orders keep working — swapping databases would orphan both.
- Design tokens (blue background, gold accents, fonts) defined once in `src/styles.css`; no per-component colour overrides.
- Logo stored as a project asset and referenced everywhere from one place, so replacing it later is a one-file change.
- Each page gets its own title/description/social tags, ready for publishing to yoursmfood.store.
