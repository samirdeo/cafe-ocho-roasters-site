# Café Ocho Roasters website

A static site (no build step). Files:

- `index.html`: the whole site
- `shop-config.js`: the Shopify connection (store address and public token)
- `assets/`: logo and, later, photos
- `vercel.json`: hosting settings for Vercel

## How it behaves

- **Not connected** (`domain` empty in `shop-config.js`): the built-in lineup shows, the bag works
  and is saved in the visitor's browser, and the Checkout button reads "Checkout opens soon".
- **Connected**: on load, the site asks Shopify for products, prices, stock and photos.
  Shopify products are matched to the built-in lineup by **handle** (below). Shopify's price,
  stock and photo replace the built-in ones. Products in Shopify that aren't in the built-in
  lineup are added to the shop. Checkout sends the bag to Shopify's own checkout page.

## Setting up products in Shopify

1. Each product must be **published to the Headless sales channel**, or the site can't see it.
2. The product **handle** (bottom of the product page in Shopify admin, under "Search engine listing")
   should match one of these so it lines up with the descriptions already on the site:

   | Coffee | Handle |
   |---|---|
   | Guatemala Manos de Mujer | `guatemala-manos-de-mujer` |
   | Meridian Blend | `meridian-blend` |
   | Mexico Sierra Azul | `mexico-sierra-azul` |
   | Sumatra Bahtera | `sumatra-bahtera` |
   | Colombia Asobombo | `colombia-asobombo` |
   | Decaf Honduras Copán SWP | `decaf-honduras-copan-swp` |
   | Nicaragua Los Ocotes | `nicaragua-los-ocotes` |
   | Pacific Fiji Blend | `pacific-fiji-blend` |
   | Costa Rican | `costa-rican` |

   Shopify makes the handle from the product title, so typing the title exactly as above
   usually gives the right handle automatically.
3. Variant options the site understands:
   - **Size**: for example `12 oz` and `2 lb`
   - **Grind** (optional): for example `Whole bean`, `Drip`, `Espresso`. If a product has no Grind
     option, the customer's grind choice is sent with the order as a line note instead.
4. For a product that isn't in the table, set **Product type** to `Light`, `Medium` or `Dark`
   so the roast filter works.

## Deploying on Vercel

**Option A: GitHub (recommended, auto-updates)**
1. Create a new GitHub repository (it can be private) and upload everything in this folder.
2. In Vercel: **Add New → Project → Import** that repository. Framework preset: **Other**.
   Leave build and output settings empty, then click **Deploy**.
3. From then on, every change pushed to the repository redeploys the site automatically.

**Option B: Vercel CLI (no GitHub)**
From inside this folder, run `npx vercel` once to link it, then `npx vercel --prod` to publish.

**Custom domain:** Vercel project → **Settings → Domains → Add**, then follow the DNS records
Vercel shows.

## Going live checklist

- [ ] Products added in Shopify, published to Headless, handles match
- [ ] Shipping, taxes, payments and policies set up in Shopify
- [ ] `shop-config.js` filled in with the store domain and **public** token
- [ ] Test order placed with Shopify's test payments, then real payments turned on

## Password lock

`middleware.js` puts a password screen in front of the whole site, checked on Vercel's servers.
The password is **not** in the code. It's read from the Vercel environment variable `SITE_PASSWORD`
(Project → Settings → Environment Variables). Change it there and redeploy to change the password.
If the variable is missing, the site stays locked. Visitors stay unlocked for 30 days on their device.
To remove the lock when you launch, delete `middleware.js` and redeploy.
