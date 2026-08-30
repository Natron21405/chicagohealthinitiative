# Chicago Health Initiative — static site

A hand-built static reproduction of the WordPress (Astra + Spectra) site, with no
build step, no PHP and no database. Everything in this folder is the deployable
site: upload it as-is.

```
site/
  index.html          Home
  our-team.html       Our Team
  donate.html         Donate
  contact-us.html     Contact Us
  404.html            Not-found page
  robots.txt, sitemap.xml
  favicon-32x32.png, apple-touch-icon.png
  assets/
    css/style.css     All styling (Astra palette + Spectra layouts)
    js/main.js        Mobile menu, scroll reveal, contact form
    img/              Logos, hero photo, headshot
```

## Deploying to Cloudflare Pages

The domain is already on Cloudflare, so Pages is the least-friction host.

1. Push this `site/` folder to a GitHub repository (or use direct upload).
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages**.
   - *Connect to Git*: pick the repo, leave the build command **empty**, set
     **Build output directory** to `site` (or `/` if the repo root is this folder).
   - *Direct upload*: drag this folder in. No build settings needed.
3. After the first deploy, open the project → **Custom domains** → **Set up a
   custom domain** → `chicagohealthinitiative.org`. Add `www` as a second custom
   domain if you want it to resolve too. Cloudflare writes the DNS records and
   issues the certificate automatically.

GitHub Pages or Netlify work identically — there is nothing to compile.

## Things that still need a real value

These were placeholders in the WordPress site too, and are carried over as such:

- **Contact form.** Static hosting cannot run the old WPForms handler. Open
  `assets/js/main.js` and set `CHI_FORM_ENDPOINT` to a form endpoint —
  [Formspree](https://formspree.io) has a free tier and takes the form exactly as
  built here. Until that is set, submitting opens the visitor's mail client with
  the message pre-filled and sends to `CHI_FORM_MAILTO` (currently
  `nathanhuntermiller@gmail.com`).
- **Donate page.** Still the "Zeffy coming soon" placeholder from the original.
  When Zeffy is ready, replace `.donate-placeholder` in `donate.html` with their
  embed snippet.
- **Address and email** on the contact page still read "Coming Soon!".

## Editing

Header and footer markup is duplicated in each HTML file (no templating engine).
If you change navigation or footer text, change it in all five pages — the mobile
menu inside `.site-header__mobile` repeats the same links, so that is two places
per page for nav changes.

All logo files are generated from `../CHI_Logo.jpg`, which is the round mark
sitting inside a black square. A circular alpha mask (supersampled 4x, then
downsampled, so the rim stays smooth) cuts the square away, so the circle sits
directly on the white header and the grey footer. `assets/img/logo.png` is
200x200 for a 100px display slot and `logo-footer.png` is 128x128 for a 64px
slot — both 2x, for retina. The favicon set (`favicon-32x32.png`,
`apple-touch-icon.png`, `assets/img/icon-192.png`) uses the same mask but is
flattened onto white on purpose — browsers and iOS composite those against
unpredictable colours. To swap the logo, replace `CHI_Logo.jpg` and regenerate
all five files with the same mask.

Colours and type live in the `:root` block at the top of `assets/css/style.css`
as the same `--ast-global-color-*` variables the WordPress theme used.

Astra had no tablet/mobile overrides for heading sizes, so `h1` stays 64px on
phones exactly as the original did. Nothing overflows at 375px, but if you want
smaller mobile headings, add an `h1 { font-size: 40px; }` rule inside the
existing `@media (max-width: 767px)` block — that is a deliberate change from the
WordPress original, not a bug fix.

## Local preview

```bash
python3 -m http.server 8000 --directory site
```
