# NumNum Bites

The original NumNum Bites storefront, with the existing chocolate/cream branding, 12 products, category filters, basket and WhatsApp ordering. Vite builds the CSS, icons and JavaScript locally; the Tailwind runtime CDN is no longer required.

## Run

Node 22 or newer. Run `npm ci`, `npm run dev`. Verify with `npm test` and `npm run build`. Deploy to Vercel using the Vite preset, `npm run build`, output `dist`.

## Firebase (optional owner editing)

Shopping and WhatsApp checkout work without Firebase. Customer orders and contact details are not stored by this site. The basket is stored only in the visitor's browser.

The original browser-only owner portal did not authenticate passwords or publish changes reliably. Owner editing now requires Firebase Authentication and an `admin: true` custom claim. There is no public account creation or client-side role assignment.

1. Connect the intended Firebase project and register its Web app.
2. Put its **public Web app configuration** in `public/firebase-config.json`. Do not put service-account credentials, private keys, or admin tokens in the repository.
3. Enable Email/Password sign-in. Provision the owner's account and grant `admin: true` from a trusted Admin SDK environment. Add the deployed Vercel hostname to Authentication's authorized domains.
4. Create Firestore in production mode and deploy `firestore.rules`. Configure Storage and deploy `storage.rules` if image uploads are needed. Review provider billing requirements before enabling services that require billing.
5. Deploy the storefront again. Sign in and save a product or content edit to publish the initial catalogue to `numnum_store/main_state`.

The configuration file is deliberately empty until the intended Firebase project is connected. Owner sign-in reports that state honestly. Unauthenticated writes are never attempted. Saves use a transaction revision check so an older owner session cannot overwrite another session's edits; refresh the catalogue after a conflict.

Uploaded images are immutable in `store-images/`. Replaced image files are retained to avoid breaking previous versions; clean up unused images through a trusted administrative process when needed. Activity shown in the dashboard is session-local and is not a shared audit trail.

## Contact and ordering

The contact form opens a prepared email or WhatsApp draft; customers send it from that app. Checkout requests bank details and delivery charges through WhatsApp. The displayed subtotal excludes delivery; promotions are agreed with the store through WhatsApp.

## Deployment notes

`vercel.json` sets the build output and response headers. Source is maintained in `Lakindu12-tech/NumNum-Bites`. A GitHub Login Connection in Vercel is needed before Vercel can automatically deploy repository pushes. A direct deployment can be used independently of that connection.
