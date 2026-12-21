/**
 * The `render_ui` call that draws rental results, built here from the database rows so the model
 * copies it and never writes card structure. Live (21 Dec 2026) the model's own cards were refused
 * for an unknown EntityCard prop (`listingId`), for inline child objects where the catalog wants
 * component ids, and, most often, for `operations` written as a broken JSON string.
 *
 * OpenBot v1.3.1 draws only what the model sends to `render_ui` (CopilotKit's GenerativeUIMiddleware);
 * it has no path where a tool result is drawn, so this is the arguments to pass on, not a renderer.
 * Every prop below is in OpenBot's catalog (tests/mde-rental-cards.test.ts holds it to the real
 * validator), and the listing id travels in the card's action, not in a prop.
 */
import { z } from "zod";

export const RenderUiSchema = z
  .object({
    target: z.literal("chat"),
    operations: z.array(z.record(z.string(), z.unknown())).min(2),
  })
  .strict()
  .describe(
    "The exact arguments for render_ui. Pass them unchanged: operations stays a JSON array.",
  );
export type RenderUi = z.infer<typeof RenderUiSchema>;

/** The listing fields a card shows; a missing one is left out, never guessed. */
export interface CardListing {
  listingId: string;
  title: string;
  neighborhood: string | null;
  city: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  sizeSqm: number | null;
  furnished: boolean | null;
  priceMonthly: number | null;
  currency: string | null;
  petFriendly: boolean | null;
  sourceUrl: string | null;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function facts(l: CardListing): string {
  const parts: string[] = [];
  if (l.bedrooms !== null)
    parts.push(l.bedrooms === 0 ? "Studio" : plural(l.bedrooms, "bedroom"));
  if (l.bathrooms !== null) parts.push(plural(l.bathrooms, "bathroom"));
  if (l.sizeSqm !== null) parts.push(`${l.sizeSqm} m²`);
  if (l.furnished !== null)
    parts.push(l.furnished ? "Furnished" : "Unfurnished");
  if (l.petFriendly !== null)
    parts.push(l.petFriendly ? "Pets allowed" : "No pets");
  return parts.length > 0 ? parts.join(" · ") : "Details not listed";
}

function price(l: CardListing): string {
  if (l.priceMonthly === null || l.currency === null) return "Price not listed";
  return `${l.currency} ${l.priceMonthly.toLocaleString("en-US")} / month`;
}

function card(l: CardListing, id: string) {
  const subtitle = [l.neighborhood, l.city].filter(Boolean).join(", ");
  return {
    id,
    component: "EntityCard",
    title: l.title,
    ...(subtitle ? { subtitle } : {}),
    description: facts(l),
    meta: price(l),
    actions: [
      { label: "Show details" },
      ...(l.sourceUrl ? [{ label: "Open listing", href: l.sourceUrl }] : []),
    ],
    // Only the id goes in the message: the title is untrusted listing text.
    onAction: {
      event: {
        name: "rental.details",
        context: { listingId: l.listingId },
        userMessage: `Show the full details of rental ${l.listingId}`,
      },
    },
  };
}

/** Cards for one or more listings, or null when there is nothing to draw. A new surface id every call. */
export function rentalRenderUi(
  listings: readonly CardListing[],
  surfaceId = `rentals-${crypto.randomUUID().slice(0, 8)}`,
): RenderUi | null {
  if (listings.length === 0) return null;
  const ids = listings.map((_, i) => `rental-${i + 1}`);
  return {
    target: "chat",
    operations: [
      {
        version: "1.0",
        createSurface: {
          surfaceId,
          components: [
            {
              id: "root",
              component: listings.length === 1 ? "Column" : "Grid",
              children: ids,
            },
          ],
        },
      },
      {
        version: "1.0",
        updateComponents: {
          surfaceId,
          components: listings.map((l, i) => card(l, ids[i] as string)),
        },
      },
    ],
  };
}
