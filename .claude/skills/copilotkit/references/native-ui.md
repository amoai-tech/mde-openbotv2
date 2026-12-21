# Native renderer and transport

Read the [provider](../../../../app/src/lib/copilot/provider.tsx), the [A2UI adapter](../../../../app/src/lib/copilot/a2ui.ts), the [gallery registry](../../../../app/src/lib/copilot/gallery-registry.ts), the [gallery components](../../../../app/src/components/gallery) and the app manifest. Prefer existing catalog entries. Check version-specific docs before adding a component.

Example: a rental comparison uses the real returned listing IDs and fields, and a missing balcony field stays unknown. Selecting a card and its map pin changes the same native state. A refresh restores the history and the result without another action.

For customer-facing generated UI keep typed inputs and results, accessible actions, mobile layout, source attribution, an error state and replay proof. Do not copy components from another app without checking that the native renderer supports them.
