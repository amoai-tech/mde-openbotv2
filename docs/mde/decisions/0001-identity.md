# 0001 — One identity for MDE V2

Status: **open**. Owner decision needed. Linear: [SAN-1719](https://linear.app/amo100/issue/SAN-1719) (one secure MDE login), [SAN-1780](https://linear.app/amo100/issue/SAN-1780). Written 19 December 2026 against upstream OpenBot v1.2.25.

## Question

Which system is the authoritative login for MDE V2, and how does a signed-in person map to their business profile, role and records in Supabase?

## What is known

- Native OpenBot signs people in through Better Auth. Configured providers include Google, Microsoft, Apple and Okta; an admin can register OpenID Connect and SAML providers at runtime ([configuration](../../configuration.md)). Identity, sessions and organizations are native.
- The MDE business database already has roles, partner membership, profiles and an actor-resolution function from the original repository. Business records are scoped to a business actor.
- The original repository bridged the two with a private Profile API and ingress that mapped a verified native identity to a business actor. Whether V2 needs that bridge is part of this decision.
- Supabase Auth can act as an OAuth 2.1 and OpenID Connect provider (checked against [Supabase's OAuth 2.1 server docs](https://supabase.com/docs/guides/auth/oauth-server) on 19 December 2026). It offers the authorization code flow with PKCE, ID tokens, a UserInfo endpoint, OIDC discovery at `https://<project-ref>.supabase.co/auth/v1/.well-known/openid-configuration`, and a JWKS endpoint. It is **beta**. It needs an authorization (consent) page that the application hosts, a registered client (confidential clients use `client_secret_basic`), and Supabase recommends asymmetric (RS256 or ES256) signing keys over the default HS256. Enabling it in a hosted project is a settings change that needs owner authorization.
- Linear SAN-1827 prefers keeping Supabase Auth where supported and says a source-repo Google/Better Auth decision does not authorize switching V2. Both are plans, not proof.

## Options

| Option | How it works | Needs proving |
| --- | --- | --- |
| A. Native sign-in is the login | OpenBot signs the person in; a verified issuer and subject map to one business profile; the server resolves the actor for every private read and write | Stable mapping that survives re-login, no email-only linking, logout clears both sides |
| B. Supabase Auth is the login | OpenBot accepts Supabase as its sign-in provider (OpenID Connect) so there is still one login | Supabase's provider role is documented but beta. Still to prove: OpenBot can register it, the claims map to the business profile, a consent page is hosted, and existing Supabase users keep their profiles |
| C. Two logins | Rejected: breaks "one login" and two-user isolation | — |

## Focused test that settles Option B

Run before choosing B; no production or hosted change. In a throwaway local OpenBot and a local or QA Supabase project:

1. Use a throwaway local or separate test Supabase project, not the QA business database. Enable the OAuth 2.1 server, set a consent page, switch to asymmetric signing keys, and register one confidential client. Record versions and the discovery document.
2. Register that provider in OpenBot ([configuration](../../configuration.md)), with every host in the discovery document in `TRUSTED_ORIGINS`, and sign in two test users.
3. **Pass when:** each user signs in once, with no second login; the issuer and subject are stable across a second sign-in and a restart; both map to their own existing business profile; user A cannot read user B's chats or records; logout ends the OpenBot session and the next request is refused.
4. **Fail when:** any endpoint or claim is missing, sign-in needs a second prompt, or the only link between the two accounts is an email address. Then choose Option A.

Record the commands, versions and results under Decision. Option A needs the same two-user and re-login checks, plus a proof that the mapping is made only from the verified issuer and subject.

## Rules for any option

- One login per person. No email-only account linking. A stable issuer-plus-subject key maps to the business profile.
- The server resolves the actor; the browser and the model never supply an actor ID.
- Two-user isolation tests pass for chats, memory, files and business records, and logout works.
- Read-only inventory of non-private data does not depend on this decision. Viewing requests, dashboards and any write do.

## Decision

Not yet made. Record the option chosen, who chose it, the date, and the proof (commands and results) here, then update [architecture.md](../architecture.md) and the SAN-1719 task.
