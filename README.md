# NumNum Bites

The original NumNum Bites storefront, with the existing chocolate/cream branding, 12 products, category filters, basket and WhatsApp ordering. Vite builds the CSS, icons and JavaScript locally; the Tailwind runtime CDN is no longer required.

## Run

Node 22 or newer. Run `npm ci`, `npm run dev`. Verify with `npm test` and `npm run build`. Deploy to Vercel using the Vite preset, `npm run build`, output `dist`.

## Owner dashboard

Owner editing uses the site's Vercel Functions and a private Vercel Blob store for catalogue data and uploaded photos. Without a saved catalogue, the storefront displays its built-in products. Customer orders and contact details are handled through WhatsApp or the customer’s email app. Their basket stays in their browser.

Connect a private Blob store to the Vercel project and set `NUMNUM_OWNER_PASSWORD` as a sensitive Production environment variable. Use a unique randomly generated password of at least 20 characters and store it in your password manager. Deploy, click the owner icon, and enter that password. Changing the password and redeploying invalidates existing owner sessions. The site checks the current version before publishing edits, so an older session cannot overwrite a newer save.

Run `npm run dev` for the public UI. Use `vercel dev` with a separate test Blob store and test password when developing owner flows. The static GitHub Pages build shows the default catalogue and the owner dashboard requires Vercel.

## Contact and ordering

The contact form opens a prepared email or WhatsApp draft; customers send it from that app. Checkout requests bank details and delivery charges through WhatsApp. The displayed subtotal excludes delivery; promotions are agreed with the store through WhatsApp.

## Deployment notes

`vercel.json` sets the build output and response headers. Source is maintained in `Lakindu12-tech/NumNum-Bites`. A GitHub Login Connection in Vercel is needed before Vercel can automatically deploy repository pushes. A direct deployment can be used independently of that connection.
