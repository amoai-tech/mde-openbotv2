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
