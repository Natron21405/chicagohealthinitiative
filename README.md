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

## Hosting

The site is live on GitHub Pages, served from the root of `main` in
<https://github.com/Natron21405/chicagohealthinitiative>:

  <https://natron21405.github.io/chicagohealthinitiative/>

Every push to `main` redeploys it — there is no build step, so a push is the
whole deploy. `.nojekyll` is present so GitHub serves the files verbatim instead
of running them through Jekyll.

```bash
git add -A && git commit -m "..." && git push
```

### Pointing chicagohealthinitiative.org at it

1. GitHub → repo → **Settings** → **Pages** → **Custom domain**: enter
   `chicagohealthinitiative.org` and save. This commits a `CNAME` file, so pull
   afterwards to keep the local copy in sync.
2. Cloudflare → **DNS** for the zone, add:

   | Type  | Name | Value                       |
   |-------|------|-----------------------------|
   | A     | `@`  | `185.199.108.153`           |
   | A     | `@`  | `185.199.109.153`           |
   | A     | `@`  | `185.199.110.153`           |
   | A     | `@`  | `185.199.111.153`           |
   | CNAME | `www`| `natron21405.github.io`     |

   (Cloudflare flattens CNAMEs at the apex, so a single `CNAME @ ->
   natron21405.github.io` also works in place of the four A records.)
3. Set those records to **DNS only** — the grey cloud, not the orange one.
   While Cloudflare proxies the domain, GitHub cannot complete the Let's Encrypt
   challenge and the custom domain stays stuck on "certificate pending".
4. Wait for the Pages settings page to show the certificate as issued (usually
   minutes), then tick **Enforce HTTPS**.
5. Optional, afterwards: turn Cloudflare's proxy back on for caching. If you do,
   set **SSL/TLS → Overview** to **Full** or **Full (strict)**. *Flexible* talks
   to GitHub over plain HTTP and produces an infinite redirect loop.
6. Also worth doing: **Settings → Pages → Verify domain** on GitHub, which stops
   anyone else from claiming the domain on their own Pages site later.

### If you would rather use Cloudflare Pages

Nothing here is GitHub-specific. Cloudflare dashboard → **Workers & Pages** →
**Create** → **Pages** → connect this repo, leave the build command **empty**,
set the output directory to `/`. Custom domains are then one click, since the
zone is already on Cloudflare. Netlify works the same way.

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
