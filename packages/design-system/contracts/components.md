# PLT component contracts

These contracts define platform-neutral inputs for the visual renderers. They intentionally exclude Shopify objects, Astro content collections and runtime state.

Liquid renderers use snake_case names; Astro renderers expose the same conceptual inputs in camelCase.

## ProductCard

Required: `title`, `url`, `price`.

Optional: `image_url`, `image_alt`, `vendor`, `compare_at_price`, `badge`, `action_label`, `action_url`.

The renderer receives already formatted price strings. Secondary-image selection, variants, money formatting, reviews, swatches and quick-add behavior stay outside the contract because they are platform/application behavior.

Style hooks the stylesheet owns (an application can add them to its markup; the Astro and Liquid renderers do not need them):

- `plt-product-card__hover-media`: a second image layered over the photo, shown on hover and focus on devices that can hover.
- `plt-media-card__actions`: the price/action row; it wraps under a long price, and the button takes the full width when the card is narrow (14rem or less). `plt-product-card` is an inline-size container (`plt-product-card`), so this follows the card's own width, not the viewport; give the card a width from its parent (a grid cell or a column).
- `plt-product-card--row`: row layout on phones (photo left, details right) inside a `plt-product-grid`, which then goes to one column.

## Cart

Style hooks only (the cart itself is application behavior): `plt-cart-lines` (the list of lines), `plt-cart-line` with `plt-cart-line__controls` (forms inside it add no box), `plt-cart-line-children` (lines nested under a parent line) and `plt-free-shipping` with `plt-free-shipping__message` (a message above a `d-progress` bar). Page-level layout, such as a two-column cart with a sticky summary, stays in the application.

## Search results

Style hooks only (no renderer): a `plt-result-list` (`ul` or `div`) of `plt-result-item` rows, each with a link `a` that may hold a 3.5rem product `img`. The photo sits on `--plt-media-background` and follows `--plt-media-fit`.

## CollectionCard

Required: `title`, `url`.

Optional: `image_url`, `image_alt`, `description`.

Collection lookup, deferred menu-image loading and CMS resolution stay outside the contract.

## Hero

Required: `heading`.

Optional: `eyebrow`, `body`, `image_url`, `image_alt`, `primary_label`, `primary_url`, `secondary_label`, `secondary_url`.

The presence of `image_url` selects the media presentation. Media acquisition, video lifecycle and CMS schema stay outside the contract.

Style hooks for banners (an application adds them to its markup; the Astro and Liquid renderers do not need them). "Mobile" is below 48rem. Without hooks the Hero looks as before.

- Height, on the root: `plt-hero--sm`, `--md`, `--lg` set a minimum (280, 340 and 390px on mobile; 420, 560 and 720px above), and `plt-hero--adapt` follows the proportions of the media. Copy taller than that makes the Hero grow and crops the media. With `--adapt`, give the `img` its `width` and `height`, so the space is reserved before it loads.
- `data-plt-position`, on the root: where the copy sits from 48rem, `{top|middle|bottom}-{start|center|end}`. On mobile it is always centred.
- `data-plt-align`, on the root: `start`, `center` or `end` for the text, badge and actions. `data-plt-align-mobile` changes it on mobile and needs `data-plt-align`.
- `--plt-hero-overlay`, on the root: strength of the overlay, `0%` to `100%` (default `30%`). Copy without a box needs enough overlay for its photo. `patio` has its own overlay and ignores it.
- `plt-hero__copy--box` with `data-plt-surface`, on `plt-hero__copy`: the copy in a box on that surface, at every width.
- `plt-hero--below`, on the root: on mobile the copy goes under the media, on the Hero ground, without the overlay.
- `plt-hero__media--split`, on `plt-hero__media`: two media side by side. Add `plt-hero__media--stack` to put one above the other on mobile, each with the height of the variant.
- Media only: leave out `plt-hero__content` and `plt-hero__overlay`, and set a height hook. This is the one case without a heading; the image needs its own `alt`.

With a height hook, `--below` or `--split`, the media covers its box instead of following `--plt-media-fit`, and transparent images sit on `--plt-media-background`. Media are direct children of `plt-hero__media` (`img`, `video` or `svg`). The heading takes any headline size (`theme-headline-sm` to `theme-headline-3xl`), and the heading and body may hold inline HTML that the application has sanitized.

## PromoStrip

Required: `heading`.

Optional: `body`, `action_label`, `action_url`, `tone` (`primary|warning`).

## ProductQuickView

Required: same as `ProductDetail`.

Optional: `trigger_label` (defaults to "Quick View").

Presents a modal wrapping a `ProductDetail` renderer. Focus management and escape behavior are handled natively by HTML `<dialog>` and `<plt-quick-view>` (`@playlovetoys/web-components`, Lit): `[data-quick-view-open]` opens it with `showModal()`, `[data-quick-view-close]` and backdrop clicks close it, page scroll is locked while any modal is open and focus returns to the trigger. Emits `plt:quick-view-open` / `plt:quick-view-close`; `open` property.

## Reviews

- **ReviewRating**: Required `rating`. Optional `max_rating` (defaults to 5), `count`. Displays a visual star rating.
- **ReviewSummary**: Required `rating`, `count`. Optional `distribution` (array of objects with `stars`, `count`, `percentage`). Shows aggregate review metrics.
- **ReviewCard**: Required `author`, `date`, `rating`, `body`. Optional `title`. Displays a single customer review.

## IncentiveBar

Required: `incentives` (array of objects with `title` and `description`).
Optional: `icon` per incentive (HTML/SVG string).

Displays a banner or grid of feature promos/incentives (e.g. Free Shipping, 24/7 Support).

Promotions, eligibility and localization stay outside the contract.

## Newsletter

Required: `heading`.

Optional: `body`, `form_action`, `method`, `input_name`, `input_placeholder`, `action_label`.

Submission handling, customer tagging, validation services and persistence stay outside the contract.

## SectionHeader

Required: `title`.

Optional: `eyebrow`, `description` (plain text, escaped), `description_html` (trusted pre-sanitized HTML rendered inside `.plt-prose`), `as` (`h1|h2|h3|h4`, default `h1`).

## EditorialCard

Required: `title`, `url`.

Optional: `image_url`, `image_alt`, `meta`, `excerpt`, `action_label`.

## SplitCta

Required: `heading`.

Optional: `eyebrow`, `body`, `image_url`, `image_alt`, `action_label`, `action_url`, `media_left` (boolean).

## Breadcrumbs

Required: `items` — array of `{ label, url? }`. The last item is the current page.

Optional: `aria_label`.

Route construction stays outside the contract.

## Navbar

Required: `site_name`, `links` — array of `{ label, url, current?, columns? }`. A link with `columns` (MegaMenu contract) opens a mega menu panel.

Optional: `logo_url`, `logo_alt`, `home_url`.

Interactive slots (search, cart) stay outside the contract; platforms inject them via named slots (`actions`, `mobile-actions`). Platform icon links and menu/search summaries can opt into `.plt-navbar__icon-action`: its icon box is 20×20px and its action box is 44×44px at widths up to 989px, without replacing native controls or changing desktop icon geometry. The class uses `--plt-navbar-icon-color` (default `--plt-color-base-content`) for both SVGs drawn with `currentColor` and their parent action; consumers set that variable on the header for merchant-defined light/dark surfaces. Platform-specific layering overrides may be needed until legacy header styles are retired. Behaviour is bundled: the component root is wrapped in `<plt-navbar>` (`@playlovetoys/web-components`, Lit), which drives `data-plt-navbar-toggle` / `aria-expanded` / `aria-controls` / `data-open` for the mobile menu (click to open/close, Escape closes and returns focus, click-outside closes) and the mega menu (below). No platform JS required. Emits `plt:navbar-toggle` (`{ open }`) and `plt:megamenu-toggle` (`{ id, open }`).

Opt-in capabilities of `<plt-navbar>`, switched on by an attribute or by the markup that carries it; a frontend that uses none of them behaves as before. They serve frontends that keep their own navbar markup (a Shopify theme with featured cards, say) and want the shared behaviour:

| Hook | On | Behaviour |
| --- | --- | --- |
| `hover-delay="150"` | `<plt-navbar>` | A hovering mouse opens a panel after this many ms, and only if the pointer is still on that trigger, so crossing the bar opens nothing. Moving between the trigger's own children does not restart the wait. While another panel is open it stays until the new one commits. Focus and ArrowDown still open at once. Default `0`: immediate. |
| `[data-plt-megamenu]` | panel | Marks a mega menu panel like `.plt-megamenu` does, for markup that keeps its own classes. The panel toggles `data-open="true|false"`; showing and hiding it is the frontend's CSS. |
| `publish-height` or `publish-height="root"` | `<plt-navbar>` | Keeps `--plt-navbar-height` equal to the element's height (a `ResizeObserver`), on the element, or on `<html>` with `root`. The element must be a block box: give the wrapper `display: block`. Removed when the element disconnects. |
| `[data-plt-navbar-deferred]` | `img` | An image that carries `data-deferred-src`, `data-deferred-srcset` and `data-deferred-sizes` (any subset) gets them applied as `src`, `srcset` and `sizes` on idle (at most 2 s after connect), or at the first hover on a trigger, focus on one, panel open or mobile menu open, whichever comes first. `navbar.activateDeferred()` does it on demand. |
| `[data-plt-navbar-overflow]` | the element that bounds the links (usually the `ul`) | Collapses the links that do not fit into a "More" item. Measured on connect, when the element resizes and when web fonts load; `navbar.reflow()` re-measures on demand. The element's width must not depend on its links. Links are hidden **from the end**, so the ones that stay are the first ones, in order. Needs the hooks below; without a `[data-plt-navbar-more]` item it does nothing. |
| `[data-plt-navbar-item="id"]` | each link's `li` | A link that may be moved into More. Gets `hidden` when it does not fit. The id ties it to its More entry. |
| `[data-plt-navbar-more]` | the More `li` (last in the bar, start with `hidden`) | Holds the toggle and the list. Shown only while some link is hidden. |
| `[data-plt-navbar-more-toggle]` | `button` in More | Opens and closes the list (`aria-expanded`, `aria-controls` to the list). ArrowDown/ArrowUp open it onto the first/last entry. |
| `[data-plt-navbar-more-list]` | `ul` in More (start with `hidden`) | The open list. The design system hangs it below the button, so it never covers it. |
| `[data-plt-navbar-more-for="id"]` | `li` in the list (start with `hidden`) | One entry per link, **plain links included**; only the entries of hidden links are shown. An entry that carries `aria-haspopup`/`aria-controls` opens the same mega menu panel as the link in the bar. |
| `overflow-min="1"` | `<plt-navbar>` | Links that always stay in the bar, however narrow it gets. Default `1`. |
| `dialog[data-plt-navbar-drawer]` | the element `aria-controls` of `[data-plt-navbar-toggle]` | Opt-in modal mobile menu. Open uses `showModal()` (native focus trap, Escape, inert page) and the shared scroll lock used by the cart drawer and quick view. Close restores focus to the toggle and releases the lock (including when two modals overlap). Backdrop clicks close it. Without this attribute the toggle keeps the plain panel contract (`data-open` / `hidden`). |
| `data-label-open` / `data-label-close` | `[data-plt-navbar-toggle]` | Become the toggle's `aria-label` when the menu is closed or open. |
| `[data-plt-navbar-drawer-close]` | control inside the drawer | Closes the modal drawer. |

Keyboard in More: Enter/Space on the button toggles; ArrowDown/ArrowUp/Home/End move between entries; ArrowRight enters an entry's panel; Escape closes the panel first, then the list, and returns focus to the button; a click outside, focus leaving, or following a link closes it. Event `plt:navbar-overflow` (`detail.hidden`: ids of the hidden links, in order) fires when that set changes, including to `[]`.

## MegaMenu

Panel shown under a `Navbar` link whose menu item has grandchildren. Text columns only; images and featured products are not part of the contract (theme-only extensions stay in the consumer).

Required: `id`, `label`, `columns` — array of `{ title, url?, children }` where `children` is an array of `{ label, url, current? }`.

Standalone renderers: Astro `MegaMenu.astro`, Liquid `megamenu.liquid`. The Navbar renderers include them from `links[].columns`.

The panel lives inside the sticky `.plt-navbar` (`.plt-megamenu`, `data-open="true|false"`); anatomy: `.plt-megamenu__inner` > `.plt-megamenu__column` > `.plt-megamenu__title` + `ul.plt-megamenu__list` > `a.plt-megamenu__link`. Its trigger is the top-level link with `aria-haspopup="true"`, `aria-expanded` and `aria-controls` (or `[data-plt-megamenu-trigger]`). `<plt-navbar>` owns the behaviour: open on hover or focus, ArrowDown into the panel, close after leaving trigger and panel (150 ms), on focus leaving or on following a link, Escape closes and returns focus; one panel open at a time.

## MarketSelector

Market and locale switch UI only. URL building, `{% form 'localization' %}`, and market resolution stay in the consumer.

Required: `countries` — array of `{ label, url, current? }`; `languages` — array of `{ label, url, current? }`.

Optional country metadata: `code` / `iso_code`, `flag`, `currency_symbol` / `currencySymbol`, `currency_code` / `currencyCode`. Optional controls: `filter_countries` / `filterCountries` (default false), `country_filter_label`, `country_filter_placeholder`, `country_filter_empty_label`, `country_aria_label`, `language_aria_label`, `current_country_label`, `current_language_label`, `current_country_code`, `current_country_flag`, `current_currency_symbol`, `current_currency_code`.

Anatomy: `<plt-market-selector>` with native `details.d-dropdown` panels (`d-menu d-dropdown-content`, `d-badge` summaries). The enhancing Lit element (load the `@playlovetoys/web-components` bundle / `navigation/define` entry) converts two-letter ISO country codes to Unicode flags and filters country options by name, code or currency when `[data-plt-market-filter]` is present. It updates `[data-plt-market-option]` and `[data-plt-market-empty]`; links remain plain `<a href>` and no localization form is submitted by the component.

The Liquid renderer also accepts trusted `country_options` and `language_options` list-item HTML in place of the corresponding link array, for example buttons associated with independent localization forms. Filterable custom country options must mark each `<li>` with `data-plt-market-option` and a searchable `data-search` value; flag spans use `data-plt-country-flag`, with `data-country-code` or `data-flag`. Pass current country metadata when supplying the country slot. Liquid renders only the controls with options. Set `placement: 'top-start'` in a footer to open the menus above their summaries. Supply a unique `group_name` to open only one menu at a time.

## Footer

Required: `site_name`.

Optional: `logo_url`, `logo_alt`, `home_url`, `tagline`, `columns` — array of `{ title, links: [{ label, url }] }`, `social` — array of `{ label, url }`.

Newsletter form markup is injected by the platform via a slot / render block.

## CartDrawer

Required: `title`.

Optional: `subtotal`, `checkout_url`, `cart_url`, `checkout_label`, `view_cart_label`, `empty_label`, `close_label`.

Line items and quantity/remove controls are injected via a slot / render block. Cart state stays outside the contract.

Interactive version: `<plt-cart-drawer>` — a modal `<dialog>` side sheet (focus contained, Escape closes, focus and page scroll restored). Data: `lines` (CartLine data below), `subtotal`, `checkout-url`, `cart-url`, `labels`, `busy`, `error` (message for a failed mutation, already translated; shown in a live region above the lines, empty removes it); methods `show()` / `hide()` / `toggle()`; events `plt:cart-drawer-open` / `plt:cart-drawer-close`. Line events bubble through it. The consumer owns every cart mutation and formats every price.

## CartLine

Required: `title`, `price`.

Optional: `url`, `image_url`, `image_alt`, `variant_label`, `quantity` (display string or number).

Quantity/remove controls are injected via a slot / render block.

Interactive version: `<plt-cart-line>` with `line` = `{ id, title, url?, imageUrl?, imageAlt?, variantTitle?, quantity, price, compareAtPrice?, maxQuantity? }` (prices are display strings). Renders a `<plt-quantity-selector>` and a remove button; emits `plt:cart-line-change` (`{ lineId, quantity, previousQuantity }`) and `plt:cart-line-remove` (`{ lineId }`); `busy` disables its controls.

## ProductGrid

No required data props. Optional: `columns` hint (`2|3|4`). Children / render block supply ProductCard (or CollectionCard) instances.

`columns` is the maximum on wide screens; narrow viewports step down so cards never overflow:

| `columns` | < 40rem | 40–64rem | ≥ 64rem |
| --- | --- | --- | --- |
| _(none)_ | 2 | 3 | 4 |
| `2` | 2 | 2 | 2 |
| `3` | 1 | 3 | 3 |
| `4` | 2 | 3 | 4 |

## ProductDetail

Required: `title`, `price`.

Optional: `vendor`, `compare_at_price`, `badge`, `description`, `images` — array of `{ url, alt? }`.

Gallery override, option pickers and add-to-cart actions are injected via slots / render blocks.

The gallery is wrapped in `<plt-product-gallery>` (`@playlovetoys/web-components`, Lit). `layout` accepts `thumbnail`, `thumbnail_slider`, `stacked` or `columns`; `mobile-layout` accepts `show`, `hide` or `columns`. Desktop `stacked` renders all media in one column and `columns` in two columns. On mobile, `show` presents the selected media with thumbnails, `hide` stacks all media without thumbnails, and `columns` shows a two-column media grid. The defaults (`thumbnail_slider`, `show`) preserve the original selected-slide + thumbnail behaviour. `.plt-product-detail__thumb` buttons carry `aria-current`; arrow keys, Home and End move between thumbnails; `selectedIndex` / `select(index)` / `selectMedia(id)` let the page select a variant's media; emits `plt:gallery-change` (`{ index, src, mediaId? }`). In grid layouts all slides remain available to assistive technology; the selected slide is marked with `data-selected`.

Opt-in capabilities, switched on by the markup that carries them (a frontend that does not render these attributes behaves as before). Media markup (image, video, embed, 3D) stays in each frontend; the element owns selection, zoom, the lightbox and the thumbnail track:

| Hook (attribute on the markup) | Behaviour |
| --- | --- |
| `[data-plt-gallery-slide]` (one per media item, same order; optional `data-media-id`) | In thumbnail mode the selected slide is shown and the others get `hidden`; in stacked/columns grid modes every slide remains visible and the selected one gets `data-selected`. Video in a hidden slide pauses (YouTube/Vimeo embeds get a pause command) and an `autoplay` video resumes when shown. `gallery.selectMedia(id)` selects by `data-media-id` and returns whether one matched, so the page can follow a variant's featured media. |
| `[data-plt-gallery-thumb]` | A thumbnail without the ProductDetail class. With `role="tab"` it also carries `aria-selected`. |
| `[data-plt-gallery-zoom]` (wraps an `img`) | Mouse pointers set `--plt-zoom-x` / `--plt-zoom-y`; CSS scales the image on hover for fine pointers at 1024px and up. Touch is ignored; reduced motion drops the transition. |
| `[data-plt-gallery-zoom-open]` + `dialog[data-plt-gallery-lightbox]` containing `[data-plt-gallery-lightbox-image]` and `[data-plt-gallery-lightbox-close]` | Opens the large image (`href`, or `data-zoom-src`; label from `data-zoom-alt`) in a modal `<dialog>`: the page behind is inert, Escape, the close button and the backdrop close it, and focus returns to the opener. Render the opener as a link to the large image, so it still works without JavaScript. |
| `[data-plt-gallery-thumb-track]`, `[data-plt-gallery-thumbs-prev]`, `[data-plt-gallery-thumbs-next]` | The track scrolls the selected thumbnail into view (it never scrolls the page); the buttons page it by one thumbnail. |


See **StickyAddToCart** for the fixed buy bar (formerly documented only as the `plt-buy-bar` style hook).

## Faq

Required: `items` — array of `{ question, answer }`.

Optional: `heading` (section title above the list).

`question` is plain text. `answer` is HTML already sanitized by the consumer (product FAQ / CMS richtext). The renderer does not sanitize.

Anatomy: wrapper `.plt-faq`; each item is daisyUI `d-collapse d-collapse-arrow` with `d-collapse-title` and `d-collapse-content`. Native `<details>` / checkbox collapse — no app JS.

## RichText

Optional: `body` — HTML already sanitized by the consumer.

Brand prose wrapper (`.plt-prose`). Not a CMS runtime: the consumer passes already-rendered HTML (or, in Astro, a default slot). Themes may override typography via tokens.

Merchant content stays inside the column, with or without the Tailwind preflight: `img`, `video`, `iframe` and `svg` shrink to it, wide tables scroll inside it, and long words and URLs wrap. The first and last child have no browser margin; a leading heading keeps its own top margin.

## StickyAddToCart

Optional: `visible` (boolean; sets `data-visible="true"` when true).

Fixed bottom bar for phones/tablets (`.plt-buy-bar`). Children / slots:

- Astro: default slot (typically price + ATC form); optional named slots are not required in v1.
- Liquid: `content` HTML (price + form), pre-assembled by the consumer.

Stacking: `position: fixed` at `z-index: 30` — the page must put its parent stacking context at `z-index: 30` or later positioned content paints over it, and leave bottom padding so the bar never covers the footer. Hidden from 64rem up. Scroll visibility, price sync, and attention-trigger timing stay in the app; attention motion uses the shared `.plt-animate-attention` / `.plt-animate-attention--tilt` utilities (see **Motion**).

## Motion

Tokens defined in `src/tokens/motion.css`:

- `--plt-motion-duration-fast` (`150ms`), `--plt-motion-duration-normal` (`250ms`), `--plt-motion-duration-attention` (`800ms`)
- `--plt-motion-ease-standard` (`ease`), `--plt-motion-ease-attention` (`cubic-bezier(0.36, 0.07, 0.19, 0.97)`)
- `--plt-motion-attention-distance` (`0.375rem`), `--plt-motion-attention-angle` (`2deg`)

Attention utilities defined in `src/utilities.css`:

- `.plt-animate-attention` — horizontal multi-oscillation nudge (`@keyframes plt-attention-x`)
- `.plt-animate-attention--tilt` — subtle rotational nudge (`@keyframes plt-attention-tilt`)

Both utilities run only under `@media (prefers-reduced-motion: no-preference)` and explicitly resolve to `animation: none;` under `@media (prefers-reduced-motion: reduce)`. Applications toggle the class when an attention burst is desired; no external animation library (`csshake`, `animate.css`) is permitted.

## Swatch

Optional: `color` (CSS colour for `background-color`), `image_url`, `image_width`, `image_height`, `image_alt`, `label` (accessible name), `size` (`sm` | `md` | `default`, omitted defaults to `1.25rem`), `shape` (`square` | `round`, default `square`), `unavailable` (boolean), `class` (extra CSS classes).

Colour or image presentation only. Availability and variant selection stay outside (`OptionPicker` / `VariantPicker`). Anatomy: `.plt-swatch` (`1.25rem`, `--plt-radius-selector`), `.plt-swatch--sm` (`1rem`), `.plt-swatch--md` (`2rem`), `.plt-swatch--circle` (`border-radius: 50%`), `.plt-swatch--round` (`border-radius: 9999px`), `.plt-swatch--square` (`border-radius: 0`), `.plt-swatch--unavailable` (dashed border + accessible diagonal strike via `linear-gradient` using `--plt-color-base-content`, without opacity dimming). Optional `.plt-swatch-control` provides interactive hover/selection/focus-visible ring styling using `--plt-color-primary` and respects `prefers-reduced-motion`. Static Liquid renderer/adapter accepts `size` (`sm` | `md`, omitted is the default size), `shape` (`circle` | `round` | `square`, omitted uses the selector radius token), `unavailable`, extra `class`, `image_width` and `image_height` (positive intrinsic dimensions; fallback 16/20/32 by size), and paired numeric `image_focal_x` / `image_focal_y` (percentage coordinates, clamped to 0–100). A missing coordinate keeps the default image position. These presentation parameters do not change the interactive VariantPicker data contract. Other renderers can use the shared shape modifiers.

## OptionPicker

Required: `name`, `options` — array of `{ label, value, selected?, disabled? }`.

Variant resolution and form wiring stay outside the contract.

## VariantPicker (pilot, Web Component)

Interactive counterpart of OptionPicker, shipped as `<plt-variant-picker>` from `@playlovetoys/web-components` (Lit). One implementation for Liquid, Astro and React; the platform adapters only normalize data.

Required: `options` — array of `{ name, values: (string | { value, label?, swatch?: { color?, image? } })[] }`; `variants` — array of `{ id, options: string[], available, title? }` with `options` positional and aligned with `options`.

Optional: `selectedVariantId`, `name` (hidden variant-id field, default `id`), `labels` (`{ soldOut?, unavailable? }`), `disabled`.

Emits `plt:variant-change` (`{ variantId, variant, available, selectedOptions, previousVariantId }`, bubbling and composed) when the shopper changes the selection.

Style hooks: composes `.plt-option-picker` with `d-btn` (`d-btn-primary` selected, `d-btn-outline` otherwise); `.plt-variant-picker__value[data-status="available|sold-out|unavailable"]`; children marked `data-plt-fallback` are the no-JavaScript fallback.

Prices, inventory quantities, cart mutations, routing and persistence stay outside the contract. See `packages/web-components/README.md`.

## QuantitySelector

Optional: `value` (default `1`), `min`, `max`, `input_name`, `decrease_label`, `increase_label`.

Interactive version: `<plt-quantity-selector>` (`value`, `min`, `max`, `step`, `name`, `disabled`, `labels`). Clamps typed values, keeps bound buttons focusable (`aria-disabled`), submits under `name`, emits `plt:quantity-change` (`{ value, previousValue }`).

## CartSummary

Required: `subtotal`.

Optional: `heading`, `checkout_url`, `checkout_label`, `note`.

## Collection filters, Marquee and CollapsibleText

Style hooks only. `plt-collection-filters` wraps a `d-collapse` panel (`plt-collection-filters__panel`, collapsed on small screens, always open from 64rem), a `plt-filter-bar`, a `plt-sort-select` and an active-filter list (`plt-collection-filters__active`). `plt-marquee` is a scrolling band (`__track`, `__group`, `__item`, `__separator`; `--plt-marquee-speed` and `--plt-marquee-direction` set the motion; it stands still under reduced motion). `plt-collapsible` clamps `__text` to `--plt-collapsible-lines` lines on small screens (unless `data-expanded`) and hides `__toggle` from 40.0625rem.

## FilterBar

Required: `filters` — array of `{ id, label, options: [{ label, value, selected?, count?, disabled? }], multiple?, range?, collapsible?, open? }`.

Optional: `action`, `method`, `submit_label`.

A filter with `multiple: true` is a checkbox group (options with value `""` are ignored; `count` is shown next to the label) and sends every checked value under the same `id`. Without it the filter is a select. A filter with `range: { min, max }` (each bound `{ name, value?, placeholder?, label? }`) is two number inputs, each sent under its own parameter (a price, say; `id` only names the group and `options` is empty). `collapsible` wraps a filter in a `<details>` group, open by default when it has an applied value (`open` overrides). An option with `disabled` is not selectable unless it is applied (a value with no results).

Facet data resolution stays outside the contract.

Liquid adapter (`plt-filter-bar.liquid`): maps Shopify `filter.type` `list` and `boolean` to `multiple: true` checkbox groups (same anatomy; a value with `count == 0` and not applied is `disabled`), and `price_range` to `range` bounds. Other Shopify filter types are skipped. `plt-sort-select.liquid` preserves active `list` / `boolean` values and price bounds the same way.

Interactive version: `<plt-filter-bar>` (`filters`, `action`, `method`, `manual`, `orientation`, `hide-chips`, `labels`, `preserve`) adds active-filter chips (one per value; a range bound is a chip such as "Price: Min 10") and "clear all"; `hide-chips` leaves the active filters to the frontend. `labels` also takes `min` and `max`, the prefix of a range chip and of a bound's accessible name. Each change emits a cancelable `plt:filter-change` (`{ values, changed, query }`; `values` holds a string per select filter and per range bound (keyed by the bound's `name`) and an array per `multiple` filter, and `query` repeats the name for arrays); if not cancelled the form submits (GET, empty filters omitted). Client-routed frontends cancel it and navigate. `manual` shows an Apply button instead. `orientation="vertical"` stacks the controls for a sidebar. `preserve` is `{ name: string | string[] }` of query parameters another control owns (the sort order, say); they are carried as hidden inputs so a native submit keeps them.

## SortSelect

Required: `options` — array of `{ label, value, selected? }`.

Optional: `name`, `label`, `action`, `method`.

Interactive version: `<plt-sort-select>`; a change emits a cancelable `plt:sort-change` (`{ name, value }`) and submits unless cancelled. `preserve` (see FilterBar) keeps the active filters through a native submit.

## SearchField

Optional: `action`, `method`, `input_name`, `placeholder`, `value`, `submit_label`.

Interactive version with suggestions: **PredictiveSearch** (below).

## PredictiveSearch

Interactive version of SearchField: `<plt-predictive-search>` (`@playlovetoys/web-components`, Lit). The element never fetches and holds no platform logic; the consumer owns the search API (for Shopify the theme bridge calls `/search/suggest.json`).

Props / attributes: `action` (default `/search`), `name` (default `q`), `method`, `value`, `placeholder`, `min-length` (default 2), `debounce` (ms, default 200), `labels`, `results`, `loading`.

`results` = `{ groups: [{ id, label, items: [{ id?, title, url, imageUrl?, imageAlt?, meta?, price? }] }], viewAllUrl? }` — `id` is `products`, `collections`, `pages` or `queries` (any string works; empty groups are skipped). Prices are display strings formatted by the consumer. `viewAllUrl` defaults to `{action}?{name}={query}`. `labels` = `{ input, submit, loading, empty, count, viewAll }`; `empty` replaces `{query}` and `count` replaces `{count}`.

States: *idle* (popup hidden below `min-length`), *loading* (`loading` set; popup shows the loading message and `aria-busy`), *results* (grouped options plus a final "view all" option), *empty* (`results` set with no items; the empty message is shown).

Events: `plt:predictive-search-query` (`{ query }`, debounced, only at `min-length` or more) asks the consumer to fetch; set `loading` before, then `results` and clear `loading`. `plt:predictive-search-select` (cancelable; `{ kind: "item" | "all", url, groupId?, item?, query }`) fires before an option is followed (click or Enter); cancel it to navigate client-side.

Accessibility (ARIA 1.2 combobox): the input has `role="combobox"`, `aria-autocomplete="list"`, `aria-expanded`, `aria-controls` (the listbox) and `aria-activedescendant`; the popup is a `role="listbox"` of `role="group"` sections (labelled by their heading) holding `role="option"` rows, each a real link. A `role="status"` live region announces loading, the number of suggestions, or the empty message. Keyboard: ArrowDown / ArrowUp move through the options and wrap, Enter follows the active option (with none active it submits the form), Escape closes the popup and a second Escape clears the field; Tab, focus loss or a pointer press outside closes it.

No-JS: the Liquid adapter renders a `data-plt-fallback` GET form that the element retires on upgrade (what was typed is kept).

Small roots: where `html` is below 16px (Dawn's 62.5% root), the field, labels, option titles and meta text stay at 14px or more and the thumbnail at 40px. Option links have no underline and long titles wrap, with or without the Tailwind preflight. `.theme-body-lg` keeps 16px and, in the `playlovetoys` theme, the quick view close button keeps 32px.

## Pagination

Required: `pages` — array of `{ label, url?, current?, disabled? }`.

Optional: `aria_label`, `prev_url`, `next_url`, `prev_label`, `next_label`, `compact`, `anchor`.

- `compact` — numbered store pagination; adds `plt-pagination--compact` for content-sized join buttons (default remains the full-title doc layout).
- `anchor` — optional URL fragment (e.g. `#Comments-123`) appended to every link (`pages[].url`, `prev_url` / `next_url`, and fallback links).

Interactive version: `<plt-pagination>` (`pages`, `previous-url`, `next-url`, `labels`, `variant="compact"`); links stay links; a plain click emits a cancelable `plt:page-change` (`{ url, label }`) so client-routed frontends can navigate themselves. Liquid/Astro adapters accept `compact` and `anchor` and map them onto the WC attributes and hrefs.

## ChipPills

Required: `items` — array of `{ label, url, current? }`.

Row of link pills for collection / related-term navigation. Anatomy: `.plt-chip-pills` of `a.d-badge` (`d-badge-primary` + `aria-current="page"` when `current`). Overflow scrolling stays in the consumer if needed.

## LocationCard

Required: `title`, `url`.

Optional: `image_url`, `image_alt`, `description`, `meta` (city/region line).

Locations index media-card — not `CollectionCard`. Anatomy: `d-card` + `.plt-media-card` + `.plt-location-card`.

## Headline scale

Five display classes on the fluid type scale, smallest to largest: `.theme-headline-sm` (`--plt-text-heading`), `.theme-headline-lg` (`--plt-text-display`), `.theme-headline-xl` (`--plt-text-display-xl`), `.theme-headline-2xl` (`--plt-text-display-2xl`) and `.theme-headline-3xl` (`--plt-text-display-3xl`). All share the display font, weight, tracking and transform; only the size changes.

Shopify `heading_size` mapping: `h2` → `sm`, `h1` → `lg`, `h0` → `xl`, `hxl` → `2xl`, `hxxl` → `3xl`. The class sets the size only; the consumer keeps choosing the heading tag.

## Carousel

Optional: `heading`, `prev_label` (default Previous), `next_label` (default Next), `pagination_style` / `paginationStyle` (`dots|counter|numbers`), `pagination_count` / `paginationCount` (number of pages), `pagination_current` / `paginationCurrent` (1-based, default 1), `pagination_label` / `paginationLabel`, and `page_label` / `pageLabel`.

Visual shell: `.plt-carousel` with a snap track (default slot / Liquid `slides` HTML), presentational prev/next `d-btn d-btn-square` buttons and an optional page indicator. When pagination is enabled, pass one direct track child per page and the matching page count. The indicator exposes `[data-plt-carousel-pagination]`, `[data-plt-carousel-current]`, `[data-plt-carousel-total]` and `[data-plt-carousel-page]`; the consumer owns scrolling, click handling and any Section Rendering request/update. Dot and number controls are buttons with an accessible page label and `aria-current="page"`; the counter announces its current page politely.

Modifier `.plt-carousel--grid-lg` (mobile-only carousel): below `64rem` the track scrolls and snaps as above; from `64rem` it becomes a grid of `--plt-carousel-columns` columns (default 3) and `.plt-carousel__nav` hides. Set `--plt-carousel-columns` on the root or the track. The consumer sizes the slides below `64rem` (for example a peek width) and resets that width from `64rem`.

## TrustBar

Required: `items` — array of `{ icon?, label, body? }` (`label` is the item heading/title).

Optional: `heading` for the section.

Anatomy: `.plt-trust-bar` grid of `.plt-trust-bar__item` (`theme-bordered`). `icon` is optional pre-sanitized HTML (Material Symbol markup, SVG, etc.). Mobile carousel behaviour stays in the app.

## LinkGrid

Optional: `heading`.

Required: `columns` — array of `{ title?, links: [{ label, url }] }` (same link-column shape as Footer).

Reusable on home and 404. Anatomy: `.plt-link-grid` of columns with `theme-headline-sm` titles and `d-menu` link lists.

## EmptyState

Required: `heading`.

Optional: `body`, `tone` (`info|warning|error`), `action_label`, `action_url`.

## Price

Required: `locale` (BCP 47 tag for `Intl.NumberFormat`), `price` — `{ amount, currencyCode }` (decimal string amount, ISO 4217 code).

Optional: `compareAtPrice`, `minPrice`, `maxPrice` (same money shape). When `minPrice` and `maxPrice` are both set, the renderer shows a range instead of `price`.

Money parsing, market rules, and Shopify `MoneyV2` mapping stay outside the contract. The Astro renderer must not hardcode a locale (for example `en-US`).

## Stock

Required: `state` — `available` | `unavailable` | `low` | `unknown`; `label` — human-readable copy supplied by the adapter (translations and threshold logic stay outside the contract).

The renderer does not interpret inventory quantities or Shopify `quantityAvailable`; it only reflects the normalized `state` and `label`.

## PageOutline

Required: `items` — array of `{ depth, slug, text }` (heading outline). Depths `2` and `3` are rendered; other depths are ignored.

Optional: `label` (defaults to `"On this page"`), `aria_label` (Liquid, defaults to `"Page outline and sections"`), `content` (Liquid: trusted pre-rendered HTML for secondary navigation).

A default slot (Astro) or `content` parameter (Liquid) may inject secondary navigation (for example a `NavTree`) below the outline. When both outline roots and the secondary navigation are present, the renderer separates them with a border using `--plt-border-color` and gap `--plt-docs-outline-section-gap`.

IntersectionObserver / scroll-spy, filesystem, and product-label i18n stay outside the contract.

## NavTree

Required: `groups` — array of `{ label, items: [{ title | label, href | url, current? }], children? }` where `children` repeats the same group shape one level deep.

Optional: `currentPath` / `current_path` — when set, the renderer marks an item current by comparing normalized paths (trailing slashes stripped) if `current` is not already provided on the item; `aria_label` (Liquid, defaults to `"Navigation"`).

The current item gets the `.plt-text-highlight` primitive (background +
color only, from `--plt-color-highlight`/`--plt-color-highlight-content`)
instead of a filled/shadowed pill — a "you are here" marker distinct from
`.theme-elevated` action buttons. Other app-level current-page pills (e.g.
plt-docs' domain rail) should reuse the same class for consistency.

Tree construction, content manifests, and sync stay outside the contract.

## EditorialShell

Astro slots: `aside`, `main`, `rail` (optional), with props `mainId`, `showAside`, `showRail`, `asideId`, `asideToggleLabel`, `asideCloseLabel`, `railAriaLabel`.
Liquid params: `main` (required trusted HTML), optional `aside` / `rail` (trusted HTML), `main_id`, `main_tag` (`main` default, or `div` allowlisted for sections nested inside an existing `<main>` landmark), `aside_id`, `aside_toggle_label`, `aside_close_label`, `aside_aria_label`, `rail_aria_label`.

- Without `rail`: two columns when `aside` is present (aside + main from the large breakpoint).
- With `rail`: two columns from the medium breakpoint (main + rail); three columns from the large breakpoint when `aside` is also present.
- Sticky side columns use `--plt-docs-sticky-top`.
- When `aside` is present, it renders inside a daisyUI drawer (`d-drawer lg:d-drawer-open`, same CSS-only mechanism as `CartDrawer`): below the large breakpoint it's a full-screen overlay opened by a focusable `<label>` trigger and closed via the overlay or a close button; from the large breakpoint it becomes the existing permanently visible sticky column. No JavaScript required.

Document chrome (html/head/header/footer), source sync, and section tabs stay in the application.

## ComparisonTable

Required: `columns` — array of `{ label, url?, meta? }`; `rows` — array of `{ label, values: string[] }`.

Optional: `heading`, `note`, `row_heading` / `rowHeading` (default `"Specification"`), `empty_value` / `emptyValue` (default `"—"`), `footer` (trusted pre-sanitized HTML or Astro `footer`/default slot), `aria_label` / `ariaLabel` (fallback accessible label when `heading` is omitted).

Anatomy: `.plt-comparison-table` wrapping `table.d-table.plt-comparison-table__table` with `th[scope="col"]`, `th[scope="row"]`, and `td[data-label]`. Below `48rem`, `thead` is visually hidden accessibly (`clip-path: inset(50%)`), rows stack as bordered cards, `th[scope="row"]` acts as the card heading, and each `td` renders a 2-column grid with `td::before { content: attr(data-label); }`. Styled exclusively with `--plt-*` tokens.

## Syncable Liquid adapters

`packages/web-components/adapters/liquid/plt-*.liquid` are what a Shopify theme copies with `npm run sync:plt`. Interactive components have hand-written adapters (see that folder's README). The static renderers below also ship as syncable, self-contained snippets generated from `renderers/liquid/*.liquid` by `npm run build:adapters` (`check:adapters` fails when stale): each has a `{% doc %}` block, uses no `{% render %}` / `{% include %}` of other snippets and no filter expressions in render arguments, takes normalized inputs, and escapes text (`body`, `content`, `description_html`, `main`, `aside`, `rail`, `footer`, `icon`, `newsletter` and `legal` are trusted HTML supplied by the theme).

| Contract | Snippet |
| --- | --- |
| EditorialCard | `plt-article-card` |
| CollectionCard | `plt-collection-card` |
| Swatch | `plt-swatch` |
| StickyAddToCart | `plt-buy-bar` |
| RichText | `plt-prose` |
| TrustBar | `plt-trust-bar` |
| LinkGrid | `plt-link-grid` |
| ChipPills | `plt-chip-pills` |
| LocationCard | `plt-location-card` |
| Newsletter | `plt-newsletter` |
| Footer | `plt-footer` |
| SearchField | `plt-search-field` |
| SectionHeader | `plt-section-header` |
| EditorialShell | `plt-editorial-shell` |
| NavTree | `plt-nav-tree` |
| PageOutline | `plt-page-outline` |
| ComparisonTable | `plt-comparison-table` |

Interactive adapters added for the Liquid theme: `plt-product-gallery` (normalized `media`; slides, thumbnails, optional zoom/lightbox, no-JS link list), `plt-quick-view` (trigger link to the product page + dialog body passed as `content`), `plt-cart-line` (normalized `line`, no-JS form posting to `/cart/change`) and `plt-predictive-search`.

## Pending storefront units

Contracts above are the implemented set. Units the website still needs (`MegaMenu`, `Faq`, and the rest) are listed in the repository doc `docs/storefront-component-inventory.md`. Do not add a contract here until that unit is requested.

## daisyUI rendering invariant

Contracts describe data only. They never replace component anatomy. Renderers must map these values into the daisyUI-first structures documented in `docs/daisyui-conformance.md`.

## Theme ownership (storefronts)

No storefront (Liquid, Astro, Hydrogen) may define its own theme tokens
(`--color-*` brand palette, `--plt-*` geometry/type) or theme utilities
(`.theme-*`, legacy `.nb-*`). Import the design-system theme
(`themes/cheesecake.css` for the Liquid-brand mirror, or another
`themes/*.css` file) and the shared primitives/typography from this package.
Shopify-specific glue (section spacing, Alpine `x-cloak`, cart dialog chrome)
may stay in the application. See `docs/storefront-visual-parity.md`.


## BlogArticlesGrid

A blog article listing container uses .plt-blog-articles-grid and
.plt-blog-articles-grid__item on each card wrapper. Set data-layout to grid or
masonry.

Optional responsive column hints use CSS custom properties:
--plt-blog-articles-grid-columns-mobile,
--plt-blog-articles-grid-columns-tablet,
--plt-blog-articles-grid-columns-desktop, and
--plt-blog-articles-grid-columns-wide (integer values from 1 to 4). The
consumer owns the merchant-facing settings and supplies these values. Grid gaps
use the theme's mobile/desktop grid spacing variables, with PLT section spacing
as fallback.

grid uses CSS Grid. masonry uses CSS multi-column flow with break-inside
protection so cards of different heights pack vertically into columns without
span classes or JavaScript. Source and keyboard order remain the document order.

## Gradient surface (`playlovetoys` theme)

Class hooks for chrome that wears the signature gradient. `.plt-gradient-surface` goes on a navbar or footer: links, headings, labels, ghost/outline buttons and focus rings turn white, `d-btn-primary` turns white with primary ink, and fields stay white. `.plt-surface-reset` goes on a panel that opens from it (dropdown, mega menu, drawer, dialog) to restore the light surface. `--plt-gradient-surface` holds the gradient. Other themes do not define these hooks.

## Section surfaces

`data-plt-surface` on a section wrapper selects its ground and repaints what is inside (`src/surfaces.css`, all themes): `base` (page), `muted` (`base-200`), and the solid `inverse` (`neutral`), `accent` and `info`. It redefines the `--plt-color-*` tokens and the daisyUI `--color-*` variables for base, primary, secondary, accent, neutral and info. On a solid surface everything uses one ink: brand buttons and badges turn ink on ground, and meta text and labels do not fade.

- Surfaces nest. A light card or dialog inside a solid surface takes `data-plt-surface="base"`.
- Do not set the attribute on `<html>`, and do not put components that paint their own ground (Hero, SplitCta, PromoStrip, `.plt-gradient-surface`) inside a solid surface. Status components (`d-alert-*`) go in a nested `base`.
- Buttons on a solid surface: `d-btn-primary` or `d-btn-outline`. The plain `d-btn` has the same ground as the surface.
- A theme changes a pair with `--plt-surface-{inverse,accent,info}` and its `-content`. `playlovetoys` uses the secondary pink for `accent` (white on the accent pink is 3.7:1). Contrast is tested in the browser for `playlovetoys` only; other themes get the contrast of their own role pairs.
- `--plt-color-heading` and `--plt-color-link` carry the `h1`–`h4` and `a` colour. They are unset by default, so the theme's own colour applies; a surface (or the `playlovetoys` Hero) sets them.
