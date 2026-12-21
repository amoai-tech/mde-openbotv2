# Rental cards in Ask MDE

How Ask MDE draws rental results, and what a Bot can rely on. Written for SAN-1896.

## What a person sees

Ask for rentals ("furnished two-bedroom in Laureles under COP 3 million") and Ask MDE answers with one
card per listing, up to six: title, area, bedrooms and bathrooms, furnished or not, and the monthly
price. A field the listing lacks is left out, never guessed ("Price not listed", "Details not listed").
**Show details** asks Ask MDE for that listing's full details; **Open listing** appears when the
listing has a source link. Maps and photos are not drawn: the listings have no coordinates, and
OpenBot v1.3.1 leaves out the `Map` component.

If cards cannot be drawn, Ask MDE answers in text with the same facts.

## How it works

1. `searchRentals` and `getRentalDetails` return the listings and a `renderUi` field: the exact
   `render_ui` arguments (`agent-mastra/src/mastra/rental-cards.ts`).
2. Ask MDE calls `render_ui`, alone in its own step, with `renderUi` unchanged.
3. OpenBot's `GenerativeUIMiddleware` checks it against the catalog and draws it.

The listing id travels in the card's click action (`rental.details`), never in a component prop, and
the action's message carries the id only, because listing titles are untrusted text.

## Limits

- OpenBot v1.3.1 draws only a `render_ui` call the model makes. A tool result is not drawn, so the
  model still copies `renderUi`. With NVIDIA Super VL, 15 and 16 of 20 copies drew; the rest were the
  array written as a JSON string. A model that copies reliably, or a newer OpenBot that draws a tool
  result, removes this.
- `tests/mde-rental-cards.test.ts` holds the output to the real middleware and a copy of OpenBot's
  catalog (`tests/fixtures/mde-ui-catalog.json`). After an OpenBot upgrade, refresh the fixture from a
  live request.

## External listing photos and render recovery

The General Assistant may find public rentals through its web research apps. These are external leads,
not MDE database records. OpenBot deliberately holds remote pictures until the person clicks **Show
image** (see [Pictures from the web](../using-openbot.md#pictures-from-the-web-in-an-answer)). Never
remove the protection or automatically fetch a model-written URL, even from a known host: its path or
query could disclose conversation data. Native same-origin attachments and stored artifact assets load
without that click. To add automatic rental photos, reuse an authorized media resolver for existing
listing photos and a same-origin stored asset; the rental tool's `photoCount` alone is not a URL.
Do not import unverified scraped photos or implement a generic URL proxy. Keep the public source link
and an honest missing-photo state when no trusted asset is available.

The native run guidance asks every Bot to send `operations` as an actual array, correct a rejected
draw once, and update an existing surface rather than recreate it. A rejected correction falls back
to source-backed facts. This is guidance, not a guarantee of model compliance; benchmark real provider
runs separately. The middleware still rejects malformed arguments and the image privacy guard stays on.
