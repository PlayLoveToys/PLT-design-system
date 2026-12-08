# Extracted theme patterns

This layer was derived from recurring visual structures in `aavendano/plt-frontend`. Shopify objects, Liquid branching, Alpine behavior and ecommerce state remain outside the design-system package.

Every pattern that contains a daisyUI component keeps the daisyUI `d-*` class and its part classes. PLT `plt-*` classes only describe composition that daisyUI does not provide; `theme-*` classes carry brand typography and visual treatment.

## Section Header

```html
<header class="plt-section-header">
  <span class="d-badge d-badge-secondary theme-label-bold plt-section-header__eyebrow">Journal</span>
  <h1 class="theme-headline-lg plt-section-header__title">Open conversations</h1>
  <p class="theme-body-lg plt-section-header__description">Editorial introduction.</p>
</header>
```

## Product Card

```html
<article class="d-card bg-base-100 theme-bordered theme-elevated plt-media-card plt-product-card">
  <a class="plt-media-card__media" href="#"><img src="product.jpg" alt="Product"></a>
  <div class="d-card-body plt-media-card__body">
    <span class="d-badge d-badge-secondary theme-label-bold">New</span>
    <h3 class="d-card-title theme-headline-sm plt-media-card__title"><a href="#">Product title</a></h3>
    <p class="theme-meta plt-media-card__meta">Vendor</p>
    <div class="d-card-actions plt-media-card__actions">
      <span class="plt-product-card__price">$49.00</span>
      <a class="d-btn d-btn-secondary d-btn-sm theme-bordered theme-elevated theme-label-bold" href="#">View</a>
    </div>
  </div>
</article>
```

Product lookup, variants, quick-add, reviews, swatches and money formatting remain platform responsibilities.

## Collection Card

```html
<a class="d-card bg-base-100 theme-bordered theme-elevated plt-media-card plt-collection-card" href="#">
  <figure class="plt-media-card__media plt-collection-card__media"><img src="collection.jpg" alt="Collection"></figure>
  <div class="d-card-body plt-media-card__body">
    <h2 class="d-card-title theme-headline-sm plt-media-card__title">Collection title</h2>
    <p class="theme-meta">Short description.</p>
  </div>
</a>
```

## Editorial Card

```html
<article class="d-card bg-base-100 theme-bordered theme-elevated plt-media-card plt-editorial-card">
  <a class="plt-media-card__media" href="#"><img src="article.jpg" alt="Article"></a>
  <div class="d-card-body plt-media-card__body">
    <h2 class="d-card-title theme-headline-sm plt-media-card__title"><a href="#">Article title</a></h2>
    <p class="theme-meta">Date · Author</p>
    <p class="theme-body-lg">Excerpt.</p>
    <div class="d-card-actions plt-media-card__actions"><a class="d-btn d-btn-ghost theme-label-bold" href="#">Read more</a></div>
  </div>
</article>
```

## Hero

```html
<section class="d-hero plt-hero plt-hero--media">
  <div class="plt-hero__media"><img src="hero.jpg" alt=""></div>
  <div class="d-hero-overlay plt-hero__overlay"></div>
  <div class="d-hero-content plt-hero__content">
    <div class="plt-hero__copy">
      <h1 class="theme-headline-lg">Shop bold.</h1>
      <p class="theme-body-lg">Hero supporting copy.</p>
      <div class="plt-hero__actions">
        <a class="d-btn d-btn-primary d-btn-lg theme-bordered theme-elevated theme-label-bold" href="#">Shop now</a>
        <a class="d-btn d-btn-outline d-btn-lg theme-bordered theme-elevated theme-label-bold" href="#">Learn more</a>
      </div>
    </div>
  </div>
</section>
```

In `plt-hero--media`, `d-btn-outline` actions switch to a light outline (and a light fill on hover) so they stay legible over the image and overlay.

Banner variants (height, copy position and alignment, copy box, overlay strength, two media, media only) are class and attribute hooks on the same markup; see the [Hero contract](../contracts/components.md#hero):

```html
<section class="d-hero plt-hero plt-hero--media plt-hero--adapt plt-hero--below" data-plt-position="middle-center" data-plt-align="center" style="--plt-hero-overlay: 0%">
  <div class="plt-hero__media"><img src="banner.jpg" alt="" width="1600" height="800"></div>
  <div class="d-hero-overlay plt-hero__overlay" aria-hidden="true"></div>
  <div class="d-hero-content plt-hero__content">
    <div class="plt-hero__copy plt-hero__copy--box" data-plt-surface="base">…</div>
  </div>
</section>
```

## Split CTA

Split CTA has no direct daisyUI component equivalent, so its outer composition remains PLT-specific while its contained primitives remain daisyUI.

```html
<section class="plt-split-cta">
  <div class="plt-split-cta__content">
    <span class="d-badge d-badge-secondary theme-label-bold">New</span>
    <h2 class="theme-headline-lg">Editorial callout</h2>
    <p class="theme-body-lg">Supporting copy.</p>
    <div><a class="d-btn d-btn-primary theme-bordered theme-elevated theme-label-bold" href="#">Learn more</a></div>
  </div>
  <div class="plt-split-cta__media"><img src="feature.jpg" alt=""></div>
</section>
```

Use `plt-split-cta--media-left` when the media should appear first on desktop.

## Promo Strip

Promo Strip is also a PLT-specific composition.

```html
<section class="plt-promo-strip">
  <div class="plt-promo-strip__inner">
    <div class="plt-promo-strip__copy">
      <h2 class="theme-headline-sm">Free shipping over $75</h2>
      <p class="theme-body-lg">Worldwide delivery.</p>
    </div>
    <a class="d-btn d-btn-secondary theme-bordered theme-elevated theme-label-bold" href="#">Claim offer</a>
  </div>
</section>
```

Use `plt-promo-strip--warning` for editorial warning-yellow callouts.

## Newsletter

```html
<section class="plt-newsletter">
  <div class="d-card bg-base-100 theme-bordered theme-elevated plt-newsletter__card">
    <div class="d-card-body plt-newsletter__content">
      <h2 class="d-card-title theme-headline-lg">Join the underground</h2>
      <p class="theme-body-lg">Get updates directly to your inbox.</p>
      <form class="plt-newsletter__form">
        <input class="d-input" type="email" placeholder="EMAIL@STORE.COM">
        <button class="d-btn d-btn-primary theme-bordered theme-elevated theme-label-bold" type="submit">Subscribe</button>
      </form>
    </div>
  </div>
</section>
```

Form submission remains platform-specific.

## Breadcrumbs

```html
<nav class="d-breadcrumbs plt-breadcrumbs" aria-label="Breadcrumb">
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/collections">Collections</a></li>
    <li><span aria-current="page">Current page</span></li>
  </ul>
</nav>
```

Route construction remains outside the component.

## Motion & Attention Utilities

Design tokens in `src/tokens/motion.css` define standard durations, easings, and attention offsets (`--plt-motion-duration-*`, `--plt-motion-ease-*`, `--plt-motion-attention-distance`, `--plt-motion-attention-angle`).

- `.plt-animate-attention` — horizontal micro-oscillation burst (`@keyframes plt-attention-x`)
- `.plt-animate-attention--tilt` — subtle rotational burst (`@keyframes plt-attention-tilt`)

Both utilities only animate under `@media (prefers-reduced-motion: no-preference)` and resolve to `animation: none` under `@media (prefers-reduced-motion: reduce)`.

## Editorial Index Patterns

Tokenized directory and editorial index compositions in `src/patterns.css`:

- `.plt-jump-nav` / `.plt-jump-nav__list` / `.plt-jump-nav__btn` — horizontal scrollable A–Z or category jump strip (with `.plt-jump-nav__btn--disabled` / `[aria-disabled="true"]`)
- `.plt-locale-tabs` / `.plt-locale-tabs__item` — multi-locale switcher bar
- `.plt-compact-list` — dense index row list
- `.plt-media-row-card` — horizontal `5rem` square thumbnail + metadata + link card

## Comparison Table

```html
<section class="plt-comparison-table" aria-label="Product comparison">
  <header class="plt-comparison-table__header">
    <h2 class="theme-headline-sm">Compare models</h2>
    <p class="plt-comparison-table__note">Specifications at a glance.</p>
  </header>
  <div class="plt-comparison-table__scroll">
    <table class="d-table plt-comparison-table__table">
      <thead>
        <tr>
          <th scope="col">Specification</th>
          <th scope="col"><a href="#">Model A</a><span class="plt-comparison-table__col-meta">$79.00</span></th>
          <th scope="col"><a href="#">Model B</a><span class="plt-comparison-table__col-meta">$119.00</span></th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Battery</th>
          <td data-label="Model A">90 min</td>
          <td data-label="Model B">120 min</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>
```

## Deliberately outside the visual core

- product swatches and variant availability resolution
- quick-add state and product form behavior
- product-card second-image data selection
- carousel scrolling behavior and Alpine directives
- cart **state** (open/close, line mutations, money math)
- Shopify route and translation resolution
- CMS/metaobject lookup

Cart drawer / cart line **UI** is now part of the design system; only runtime state stays in the application. Those platform concerns reuse the daisyUI + PLT visual layer.
