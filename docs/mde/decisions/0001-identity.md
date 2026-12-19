# 0001 — One identity for MDE V2

Status: **open**. Owner decision needed. Linear: [SAN-1719](https://linear.app/amo100/issue/SAN-1719) (one secure MDE login), [SAN-1780](https://linear.app/amo100/issue/SAN-1780). Written 19 December 2026 against upstream OpenBot v1.2.25.

## Question

Which system is the authoritative login for MDE V2, and how does a signed-in person map to their business profile, role and records in Supabase?

## What is known

- Native OpenBot signs people in through Better Auth. Configured providers include Google, Microsoft, Apple and Okta; an admin can register OpenID Connect and SAML providers at runtime ([configuration](../../configuration.md)). Identity, sessions and organizations are native.
- The MDE business database already has roles, partner membership, profiles and an actor-resolution function from the original repository. Business records are scoped to a business actor.
- The original repository bridged the two with a private Profile API and ingress that mapped a verified native identity to a business actor. Whether V2 needs that bridge is part of this decision.
- Linear SAN-1827 prefers keeping Supabase Auth where supported and says a source-repo Google/Better Auth decision does not authorize switching V2. Both are plans, not proof.

## Options

| Option | How it works | Needs proving |
| --- | --- | --- |
| A. Native sign-in is the login | OpenBot signs the person in; a verified issuer and subject map to one business profile; the server resolves the actor for every private read and write | Stable mapping that survives re-login, no email-only linking, logout clears both sides |
| B. Supabase Auth is the login | OpenBot accepts Supabase as its sign-in provider (OpenID Connect) so there is still one login | Supabase can act as a provider OpenBot accepts, with the required endpoints and claims; existing Supabase users keep their profiles |
| C. Two logins | Rejected: breaks "one login" and two-user isolation | — |

## Rules for any option

- One login per person. No email-only account linking. A stable issuer-plus-subject key maps to the business profile.
- The server resolves the actor; the browser and the model never supply an actor ID.
- Two-user isolation tests pass for chats, memory, files and business records, and logout works.
- Read-only inventory of non-private data does not depend on this decision. Viewing requests, dashboards and any write do.

## Decision

Not yet made. Record the option chosen, who chose it, the date, and the proof (commands and results) here, then update [architecture.md](../architecture.md) and the SAN-1719 task.
